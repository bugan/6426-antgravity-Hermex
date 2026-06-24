import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

serve(async (req) => {
  // Only allow POST request
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 })
  }

  const authHeader = req.headers.get('Authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return new Response('Unauthorized', { status: 401 })
  }

  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const supabaseUrl = Deno.env.get('SUPABASE_URL')

  if (!serviceRoleKey || !supabaseUrl) {
    return new Response('Server Configuration Error', { status: 500 })
  }

  // Initialize client with service role key to bypass RLS
  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey)

  let processedCount = 0
  let successCount = 0
  let errorCount = 0

  try {
    // 1. Read up to 10 messages from the queue
    const { data: messages, error: readError } = await supabaseAdmin.rpc('reserva_queue_read', {
      batch_size: 10,
    })

    if (readError) {
      throw readError
    }

    if (messages && messages.length > 0) {
      for (const msg of messages) {
        processedCount++
        const payload = msg.message; // PGMQ payload: { veiculo_id, start_at, end_at, filial_retirada_id, filial_devolucao_id, observacoes, idempotency_key, job_id, user_id }
        const msgId = msg.msg_id;

        try {
          // 2. Call the atomic reservation transaction
          const { data: bookingResult, error: txError } = await supabaseAdmin.rpc('reservar_veiculo_atomico', {
            p_veiculo_id: payload.veiculo_id,
            p_start_at: payload.start_at,
            p_end_at: payload.end_at,
            p_cliente_id: payload.user_id, // matching auth.users relationship
            p_filial_retirada_id: payload.filial_retirada_id || null,
            p_filial_devolucao_id: payload.filial_devolucao_id || null,
            p_observacoes: payload.observacoes || null,
            p_idempotency_key: payload.idempotency_key || null,
          })

          if (txError) {
            // Business logic failure (e.g. date overlap, constraint conflict)
            errorCount++
            // Update status to 'error'
            await supabaseAdmin
              .from('reservas_status')
              .update({
                status: 'error',
                error_message: txError.message || 'Veículo já reservado no período solicitado',
                updated_at: new Date().toISOString(),
              })
              .eq('job_id', payload.job_id)
          } else {
            successCount++
            // Update status to 'success'
            await supabaseAdmin
              .from('reservas_status')
              .update({
                status: 'success',
                locacao_id: bookingResult.locacao_id || bookingResult,
                updated_at: new Date().toISOString(),
              })
              .eq('job_id', payload.job_id)
          }

          // 3. Remove message from PGMQ queue
          await supabaseAdmin.rpc('reserva_queue_delete', {
            p_msg_id: msgId,
          })

        } catch (innerErr: any) {
          errorCount++
          console.error(`Error processing message ${msgId}:`, innerErr.message)
          // Try updating job status to error
          await supabaseAdmin
            .from('reservas_status')
            .update({
              status: 'error',
              error_message: innerErr.message || 'Erro durante o processamento interno',
              updated_at: new Date().toISOString(),
            })
            .eq('job_id', payload.job_id)

          // Delete from queue since we recorded the failure
          await supabaseAdmin.rpc('reserva_queue_delete', {
            p_msg_id: msgId,
          })
        }
      }
    }

    return new Response(
      JSON.stringify({
        processed: processedCount,
        success: successCount,
        errors: errorCount,
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
})
