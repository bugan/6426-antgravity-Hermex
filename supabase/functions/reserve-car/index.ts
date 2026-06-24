import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, idempotency-key',
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ code: 'UNAUTHORIZED', message: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const idempotencyKey = req.headers.get('Idempotency-Key')
    if (!idempotencyKey) {
      return new Response(JSON.stringify({ code: 'VALIDATION_ERROR', message: 'Missing Idempotency-Key header' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Initialize Supabase Client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    )

    // Parse request body
    const { veiculo_id, start_at, end_at, filial_retirada_id, filial_devolucao_id, observacoes } = await req.json()

    if (!veiculo_id || !start_at || !end_at) {
      return new Response(JSON.stringify({ code: 'VALIDATION_ERROR', message: 'Missing required parameters' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Call RPC: reserva_enqueue
    const { data, error } = await supabaseClient.rpc('reserva_enqueue', {
      p_veiculo_id: veiculo_id,
      p_start_at: start_at,
      p_end_at: end_at,
      p_filial_retirada_id: filial_retirada_id || null,
      p_filial_devolucao_id: filial_devolucao_id || null,
      p_observacoes: observacoes || null,
      p_idempotency_key: idempotencyKey,
    })

    if (error) {
      const isConflict = error.message.includes('idempotency') || error.message.includes('conflito');
      const statusCode = isConflict ? 422 : 400;
      const errorCode = isConflict ? 'IDEMPOTENCY_CONFLICT' : 'VALIDATION_ERROR';

      return new Response(JSON.stringify({ code: errorCode, message: error.message }), {
        status: statusCode,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(
      JSON.stringify({
        job_id: data.job_id || data,
        status: 'pending',
        message: 'Reserva enfileirada para processamento',
      }),
      {
        status: 202,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  } catch (err: any) {
    return new Response(JSON.stringify({ code: 'SERVER_ERROR', message: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
