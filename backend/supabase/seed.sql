-- Multi-Gym 3D Platform: Sample Seed Data (3 Local Gyms)
-- Safe to run once on fresh database (deterministic UUIDs with ON CONFLICT DO NOTHING)

insert into public.gyms (
  id, name, slug, tagline, about, address, area, lat, lng,
  phone, whatsapp, theme_color, timings, is_featured, is_active
)
values
  (
    '11111111-1111-4111-8111-111111111111',
    'IronForge Performance Studio',
    'ironforge-performance-studio',
    'Raw strength, Olympic lifting, and metabolic conditioning',
    'Built for serious lifters and everyday athletes alike, IronForge combines competition-grade Eleiko racks, turf conditioning lanes, and coach-led strength blocks.',
    '100 Feet Road, HAL 2nd Stage, Indiranagar',
    'Indiranagar',
    12.9784,
    77.6408,
    '+919845011111',
    '919845011111',
    '#ff3b3b',
    '{"mon_sat": "5:30 AM - 10:30 PM", "sun": "7:00 AM - 2:00 PM"}'::jsonb,
    true,
    true
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    'PulseFit 360 Arena',
    'pulsefit-360-arena',
    'Functional HIIT, boxing, and recovery under one roof',
    'A high-energy urban training arena featuring heart-rate-tracked HIIT zones, heavy-bag boxing studios, and dedicated mobility & sauna recovery suites.',
    '80 Feet Road, 4th Block, Koramangala',
    'Koramangala',
    12.9352,
    77.6245,
    '+919845022222',
    '919845022222',
    '#00d4ff',
    '{"mon_sat": "6:00 AM - 10:00 PM", "sun": "6:30 AM - 1:30 PM"}'::jsonb,
    true,
    true
  ),
  (
    '33333333-3333-4333-8333-333333333333',
    'Apex Barbell Club',
    'apex-barbell-club',
    'Neighborhood strength & hypertrophy training made accessible',
    'Clean equipment, zero overcrowding, and structured beginner-to-advanced hypertrophy programs with friendly floor trainers.',
    '27th Main Road, Sector 1, HSR Layout',
    'HSR Layout',
    12.9121,
    77.6446,
    '+919845033333',
    '919845033333',
    '#f59e0b',
    '{"mon_sat": "5:30 AM - 10:00 PM", "sun": "7:00 AM - 12:00 PM"}'::jsonb,
    false,
    true
  )
on conflict (id) do nothing;

-- Facilities
insert into public.facilities (id, gym_id, name, icon, sort_order) values
  ('11111111-aaaa-4111-8111-000000000001', '11111111-1111-4111-8111-111111111111', 'Olympic Lifting Platforms', 'dumbbell', 1),
  ('11111111-aaaa-4111-8111-000000000002', '11111111-1111-4111-8111-111111111111', 'Turf Conditioning Zone', 'flame', 2),
  ('11111111-aaaa-4111-8111-000000000003', '11111111-1111-4111-8111-111111111111', 'Steam & Locker Rooms', 'droplets', 3),
  ('11111111-aaaa-4111-8111-000000000004', '11111111-1111-4111-8111-111111111111', 'InBody Composition Scan', 'activity', 4),

  ('22222222-aaaa-4222-8222-000000000001', '22222222-2222-4222-8222-222222222222', 'HIIT & Turf Arena', 'zap', 1),
  ('22222222-aaaa-4222-8222-000000000002', '22222222-2222-4222-8222-222222222222', 'Boxing Heavy Bags', 'shield', 2),
  ('22222222-aaaa-4222-8222-000000000003', '22222222-2222-4222-8222-222222222222', 'Infrared Sauna', 'sparkles', 3),
  ('22222222-aaaa-4222-8222-000000000004', '22222222-2222-4222-8222-222222222222', 'Free Parking', 'car', 4),

  ('33333333-aaaa-4333-8333-000000000001', '33333333-3333-4333-8333-333333333333', 'Free Weights & Power Racks', 'dumbbell', 1),
  ('33333333-aaaa-4333-8333-000000000002', '33333333-3333-4333-8333-333333333333', 'Cardio Deck', 'heart-pulse', 2),
  ('33333333-aaaa-4333-8333-000000000003', '33333333-3333-4333-8333-333333333333', 'Personal Training', 'user-check', 3)
on conflict (id) do nothing;

-- Plans
insert into public.plans (id, gym_id, name, price, currency, duration_months, features, is_popular, sort_order) values
  ('11111111-bbbb-4111-8111-000000000001', '11111111-1111-4111-8111-111111111111', 'Monthly Open Gym', 2999, 'INR', 1, array['Full floor access', 'Locker & shower access', '1 InBody scan'], false, 1),
  ('11111111-bbbb-4111-8111-000000000002', '11111111-1111-4111-8111-111111111111', 'Quarterly Strength', 7499, 'INR', 3, array['Full floor access', '2 group conditioning classes/wk', 'Monthly InBody scan'], true, 2),
  ('11111111-bbbb-4111-8111-000000000003', '11111111-1111-4111-8111-111111111111', 'Annual Athlete', 23999, 'INR', 12, array['Unlimited floor + classes', '4 PT assessment sessions', 'Guest passes (1/month)'], false, 3),

  ('22222222-bbbb-4222-8222-000000000001', '22222222-2222-4222-8222-222222222222', 'Drop-In Monthly', 2499, 'INR', 1, array['Open gym & cardio', 'Boxing bag access', 'Locker access'], false, 1),
  ('22222222-bbbb-4222-8222-000000000002', '22222222-2222-4222-8222-222222222222', 'Half-Yearly 360', 11999, 'INR', 6, array['Unlimited HIIT & boxing', 'Infrared sauna access', 'Nutrition check-in'], true, 2),

  ('33333333-bbbb-4333-8333-000000000001', '33333333-3333-4333-8333-333333333333', 'Starter Monthly', 1499, 'INR', 1, array['Full equipment access', 'General floor trainer support'], false, 1),
  ('33333333-bbbb-4333-8333-000000000002', '33333333-3333-4333-8333-333333333333', 'Annual Saver', 11999, 'INR', 12, array['Full equipment access', 'Custom 12-week hypertrophy split', '15-day membership freeze'], true, 2)
on conflict (id) do nothing;

-- Trainers
insert into public.trainers (id, gym_id, name, speciality, experience, sort_order) values
  ('11111111-cccc-4111-8111-000000000001', '11111111-1111-4111-8111-111111111111', 'Vikram Nair', 'Powerlifting & Olympic Lifts', '8 yrs', 1),
  ('11111111-cccc-4111-8111-000000000002', '11111111-1111-4111-8111-111111111111', 'Ananya Rao', 'Metabolic Conditioning & Mobility', '5 yrs', 2),
  ('22222222-cccc-4222-8222-000000000001', '22222222-2222-4222-8222-222222222222', 'Rohan Deshmukh', 'Boxing & HIIT Coaching', '7 yrs', 1),
  ('33333333-cccc-4333-8333-000000000001', '33333333-3333-4333-8333-333333333333', 'Karthik Shetty', 'Hypertrophy & Fat Loss', '6 yrs', 1)
on conflict (id) do nothing;

-- Classes
insert into public.classes (id, gym_id, name, trainer_id, day, time, sort_order) values
  ('11111111-dddd-4111-8111-000000000001', '11111111-1111-4111-8111-111111111111', 'Barbell Technique Clinic', '11111111-cccc-4111-8111-000000000001', 'Tue / Thu', '7:00 AM', 1),
  ('11111111-dddd-4111-8111-000000000002', '11111111-1111-4111-8111-111111111111', 'Engine & Sled Conditioning', '11111111-cccc-4111-8111-000000000002', 'Mon / Wed / Fri', '6:30 PM', 2),
  ('22222222-dddd-4222-8222-000000000001', '22222222-2222-4222-8222-222222222222', 'Pulse Boxing Burn', '22222222-cccc-4222-8222-000000000001', 'Daily (Mon-Sat)', '7:30 AM & 7:00 PM', 1),
  ('33333333-dddd-4333-8333-000000000001', '33333333-3333-4333-8333-333333333333', 'Beginner Lift Foundations', '33333333-cccc-4333-8333-000000000001', 'Saturday', '9:00 AM', 1)
on conflict (id) do nothing;

-- Gallery (sample URLs ready to be replaced by real gym-images uploads)
insert into public.gallery (id, gym_id, url, type, caption, sort_order) values
  ('11111111-eeee-4111-8111-000000000001', '11111111-1111-4111-8111-111111111111', 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1400&q=80', 'photo', 'Main barbell and squat rack floor', 1),
  ('11111111-eeee-4111-8111-000000000002', '11111111-1111-4111-8111-111111111111', 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=2048&q=80', 'panorama_360', '360° Training Floor Panorama', 2),
  ('22222222-eeee-4222-8222-000000000001', '22222222-2222-4222-8222-222222222222', 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1400&q=80', 'photo', 'Functional turf & kettlebell rig', 1),
  ('33333333-eeee-4333-8333-000000000001', '33333333-3333-4333-8333-333333333333', 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1400&q=80', 'photo', 'Free weights bay', 1)
on conflict (id) do nothing;

-- Offers
insert into public.offers (id, gym_id, title, description, discount, code, valid_till, is_active) values
  ('11111111-ffff-4111-8111-000000000001', '11111111-1111-4111-8111-111111111111', 'Free 3-Day Trial Pass', 'Try all racks, turf lanes, and 1 coach-led session free.', '100% Free Trial', 'FORGE3', current_date + interval '60 days', true),
  ('22222222-ffff-4222-8222-000000000001', '22222222-2222-4222-8222-222222222222', 'New Year Kickstart Offer', 'Zero joining fee on 6-month memberships.', '₹1,500 Off', 'PULSE360', current_date + interval '45 days', true),
  ('33333333-ffff-4333-8333-000000000001', '33333333-3333-4333-8333-333333333333', 'Student Discount', 'Valid college ID gets 15% off monthly plans.', '15% Off', 'APEX15', current_date + interval '90 days', true)
on conflict (id) do nothing;

-- Sample enquiries
insert into public.enquiries (id, gym_id, name, phone, message, plan_interest, status) values
  ('11111111-9999-4111-8111-000000000001', '11111111-1111-4111-8111-111111111111', 'Siddharth Menon', '+919900112233', 'Would like to book a morning trial session for Olympic lifting.', 'Quarterly Strength', 'new'),
  ('22222222-9999-4222-8222-000000000001', '22222222-2222-4222-8222-222222222222', 'Meera Krishnan', '+919900445566', 'Are boxing gloves provided for trial classes?', 'Half-Yearly 360', 'contacted')
on conflict (id) do nothing;
