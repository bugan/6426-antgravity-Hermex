import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const supabaseUrl = Deno.env.get('SUPABASE_URL')

    if (!serviceRoleKey || !supabaseUrl) {
      throw new Error('Supabase configuration missing in environment variables')
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey)

    // Parse Form Data
    const formData = await req.formData()
    const modelo = formData.get('modelo') as string
    let marcaId = formData.get('marcaId') as string
    const novaMarcaNome = formData.get('novaMarcaNome') as string
    const ano = Number(formData.get('ano'))
    const cor = formData.get('cor') as string
    const categoria = formData.get('categoria') as string
    const transmissao = formData.get('transmissao') as string
    const placa = formData.get('placa') as string
    const precoPorDia = Number(formData.get('precoPorDia'))
    const capacidadePassageiros = Number(formData.get('capacidadePassageiros'))
    const capacidadeMalas = Number(formData.get('capacidadeMalas'))
    const arCondicionado = formData.get('arCondicionado') === 'true'
    const travaEletrica = formData.get('travaEletrica') === 'true'
    const freioAbs = formData.get('freioAbs') === 'true'
    const direcaoHidraulica = formData.get('direcaoHidraulica') === 'true'
    const eletrico = formData.get('eletrico') === 'true'

    const images = formData.getAll('imagens[]') as File[]

    if (!modelo || !ano || !placa || !precoPorDia) {
      return new Response(JSON.stringify({ error: 'Missing required vehicle fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 1. Create Brand if not exists
    if (!marcaId && novaMarcaNome) {
      const { data: brandData, error: brandError } = await supabaseAdmin
        .from('marcas')
        .insert({
          nome: novaMarcaNome,
          logo_url: null,
        })
        .select('id')
        .single()

      if (brandError) {
        throw new Error(`Error creating new brand: ${brandError.message}`)
      }
      marcaId = brandData.id
    }

    if (!marcaId) {
      return new Response(JSON.stringify({ error: 'Vehicle brand is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 2. Insert vehicle
    const { data: veiculoData, error: veiculoError } = await supabaseAdmin
      .from('veiculos')
      .insert({
        modelo,
        marca_id: marcaId,
        ano,
        cor,
        categoria,
        transmissao,
        placa,
        preco_por_dia: precoPorDia,
        capacidade_passageiros: capacidadePassageiros,
        capacidade_malas: capacidadeMalas,
        ar_condicionado: arCondicionado,
        trava_eletrica: travaEletrica,
        freio_abs: freioAbs,
        direcao_hidraulica: direcaoHidraulica,
        eletrico,
        disponivel: true,
      })
      .select('id')
      .single()

    if (veiculoError) {
      throw new Error(`Error creating vehicle record: ${veiculoError.message}`)
    }

    const veiculoId = veiculoData.id

    // 3. Upload images and insert records
    if (images && images.length > 0) {
      let order = 1
      for (const img of images) {
        const fileExt = img.name.split('.').pop() || 'jpg'
        const filePath = `${veiculoId}/${order}.${fileExt}`

        // Upload to Storage
        const { error: uploadError } = await supabaseAdmin.storage
          .from('veiculos')
          .upload(filePath, img, {
            contentType: img.type,
            upsert: true,
          })

        if (uploadError) {
          console.error(`Upload error for image ${order}:`, uploadError.message)
          continue
        }

        // Get public URL
        const { data: { publicUrl } } = supabaseAdmin.storage
          .from('veiculos')
          .getPublicUrl(filePath)

        // Insert into imagens_veiculo
        await supabaseAdmin.from('imagens_veiculo').insert({
          veiculo_id: veiculoId,
          url: publicUrl,
          ordem: order,
        })

        order++
      }
    }

    return new Response(JSON.stringify({ id: veiculoId }), {
      status: 201,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
