// Supabase Edge Function: submit-enquiry
// Optional server-side endpoint for Cloudflare Turnstile verification + webhook/email alert.
// Public MVP enquiries can either insert directly via RLS or call this function.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface EnquiryPayload {
  gym_id?: string;
  name?: string;
  phone?: string;
  message?: string | null;
  plan_interest?: string | null;
  turnstile_token?: string;
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function verifyTurnstile(token: string, secret: string, remoteIp?: string | null) {
  const form = new URLSearchParams({ secret, response: token });
  if (remoteIp) form.set('remoteip', remoteIp);

  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: form,
  });

  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return data.success === true;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  let payload: EnquiryPayload;
  try {
    payload = (await req.json()) as EnquiryPayload;
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400);
  }

  const gymId = payload.gym_id?.trim() ?? '';
  const name = payload.name?.trim() ?? '';
  const phone = payload.phone?.trim() ?? '';
  const message = payload.message?.trim() || null;
  const planInterest = payload.plan_interest?.trim() || null;

  if (!gymId || !name || name.length >= 100 || phone.length < 7 || phone.length >= 20) {
    return jsonResponse({ error: 'Valid gym_id, name (<100 chars), and phone (7-19 chars) are required' }, 400);
  }

  if (message && message.length > 500) {
    return jsonResponse({ error: 'Message must be 500 characters or fewer' }, 400);
  }

  const turnstileSecret = Deno.env.get('TURNSTILE_SECRET_KEY');
  if (turnstileSecret) {
    if (!payload.turnstile_token) {
      return jsonResponse({ error: 'Captcha token is required' }, 400);
    }
    const clientIp = req.headers.get('cf-connecting-ip') ?? req.headers.get('x-forwarded-for');
    const valid = await verifyTurnstile(payload.turnstile_token, turnstileSecret, clientIp);
    if (!valid) {
      return jsonResponse({ error: 'Captcha verification failed' }, 403);
    }
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
  if (!supabaseUrl || !supabaseAnonKey) {
    return jsonResponse({ error: 'Supabase environment variables are not configured' }, 500);
  }

  // Uses anon key so database RLS policies remain the single source of truth
  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  const { error } = await supabase.from('enquiries').insert({
    gym_id: gymId,
    name,
    phone,
    message,
    plan_interest: planInterest,
    status: 'new',
  });

  if (error) {
    return jsonResponse({ error: error.message }, 400);
  }

  // Optional webhook notification (Slack / Zapier / n8n / Make)
  const webhookUrl = Deno.env.get('ENQUIRY_WEBHOOK_URL');
  if (webhookUrl) {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'gym.enquiry.created',
        gym_id: gymId,
        name,
        phone,
        message,
        plan_interest: planInterest,
        created_at: new Date().toISOString(),
      }),
    }).catch((err) => {
      console.error('Optional enquiry webhook failed:', err);
    });
  }

  return jsonResponse({ ok: true }, 201);
});
