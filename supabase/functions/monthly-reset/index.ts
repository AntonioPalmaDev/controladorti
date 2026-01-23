import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get current month/year in MM/YYYY format
    const now = new Date();
    const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
    const currentYear = now.getFullYear();
    const mesReferencia = `${currentMonth}/${currentYear}`;

    console.log(`Checking/creating payments for: ${mesReferencia}`);

    // Get all active collaborators
    const { data: colaboradores, error: colabError } = await supabase
      .from('colaboradores')
      .select('id, nome')
      .eq('ativo', true);

    if (colabError) {
      console.error('Error fetching colaboradores:', colabError);
      throw colabError;
    }

    console.log(`Found ${colaboradores?.length || 0} active collaborators`);

    // Check which collaborators already have payments for this month
    const { data: existingPayments, error: payError } = await supabase
      .from('pagamentos')
      .select('colaborador_id')
      .eq('mes_referencia', mesReferencia);

    if (payError) {
      console.error('Error fetching existing payments:', payError);
      throw payError;
    }

    const existingColaboradorIds = new Set(existingPayments?.map(p => p.colaborador_id) || []);

    // Filter collaborators that don't have a payment for this month
    const missingPayments = colaboradores?.filter(c => !existingColaboradorIds.has(c.id)) || [];

    console.log(`Creating ${missingPayments.length} new payment records`);

    if (missingPayments.length > 0) {
      // Create pending payment records for missing collaborators
      const newPayments = missingPayments.map(c => ({
        colaborador_id: c.id,
        mes_referencia: mesReferencia,
        status: 'pendente',
      }));

      const { error: insertError } = await supabase
        .from('pagamentos')
        .insert(newPayments);

      if (insertError) {
        console.error('Error inserting payments:', insertError);
        throw insertError;
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        mes_referencia: mesReferencia,
        created: missingPayments.length,
        total_colaboradores: colaboradores?.length || 0,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error in monthly-reset:', error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
