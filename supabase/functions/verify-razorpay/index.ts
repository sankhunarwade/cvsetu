// Supabase Edge Function: verify-razorpay
// Deploy with: supabase functions deploy verify-razorpay
// Set secret: supabase secrets set RAZORPAY_KEY_SECRET=your_secret

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { templateId, razorpay_payment_id, razorpay_order_id, razorpay_signature } = await req.json();
    if (!templateId || !razorpay_payment_id) {
      return new Response(JSON.stringify({ error: 'Missing templateId or payment_id' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Optional HMAC SHA-256 signature verification when order_id + secret are provided
    const secret = Deno.env.get('RAZORPAY_KEY_SECRET');
    if (secret && razorpay_order_id && razorpay_signature) {
      const encoder = new TextEncoder();
      const key = await crypto.subtle.importKey(
        'raw',
        encoder.encode(secret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
      );
      const sigBuffer = await crypto.subtle.sign(
        'HMAC',
        key,
        encoder.encode(`${razorpay_order_id}|${razorpay_payment_id}`)
      );
      const expectedSig = Array.from(new Uint8Array(sigBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');

      if (expectedSig !== razorpay_signature) {
        return new Response(JSON.stringify({ error: 'Invalid Razorpay signature' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    const { error: insertError } = await supabase.from('unlocked_templates').upsert(
      {
        user_id: user.id,
        template_id: templateId,
        payment_id: razorpay_payment_id,
        amount_paid: 30,
      },
      { onConflict: 'user_id,template_id' }
    );

    if (insertError) throw insertError;

    return new Response(JSON.stringify({ success: true, templateId }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message || 'Verification failed' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
