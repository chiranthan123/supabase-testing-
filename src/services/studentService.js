import { supabase, isSupabaseConfigured, supabaseConfigError } from '../lib/supabaseClient';

const TABLE_NAME = 'students';

export const COURSE_OPTIONS = [
  'Computer Science',
  'Data Science & AI',
  'Software Engineering',
  'Cybersecurity',
  'Information Systems',
  'Cloud Architecture',
  'Web Development',
  'Business Analytics',
];

function ensureClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(supabaseConfigError || 'Supabase client is not initialized.');
  }
  return supabase;
}

function formatSupabaseError(error) {
  if (!error) return 'An unknown database error occurred.';
  if (error.code === '23505') {
    return 'A student with this email address is already registered.';
  }
  if (error.code === '42P01') {
    return 'The "students" table does not exist in Supabase yet. Run supabase/schema.sql in your Supabase SQL Editor.';
  }
  if (error.code === '42501') {
    return 'Permission denied by Supabase Row Level Security. Ensure the RLS policies from supabase/schema.sql are applied.';
  }
  return error.message || 'Database request failed.';
}

export function validateStudentInput(values) {
  const errors = {};
  const fullName = (values.full_name ?? '').trim();
  const email = (values.email ?? '').trim();
  const ageRaw = String(values.age ?? '').trim();
  const course = (values.course ?? '').trim();
  const phone = (values.phone ?? '').trim();

  if (!fullName) {
    errors.full_name = 'Full name is required.';
  } else if (fullName.length < 2) {
    errors.full_name = 'Full name must be at least 2 characters.';
  } else if (fullName.length > 100) {
    errors.full_name = 'Full name must be 100 characters or fewer.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!emailRegex.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!ageRaw) {
    errors.age = 'Age is required.';
  } else {
    const ageNum = Number(ageRaw);
    if (!Number.isInteger(ageNum) || ageNum < 15 || ageNum > 120) {
      errors.age = 'Age must be a whole number between 15 and 120.';
    }
  }

  if (!course) {
    errors.course = 'Please select or enter a course.';
  }

  const digitsOnly = phone.replace(/\D/g, '');
  const phoneCharsValid = /^[+\d\s\-().]+$/.test(phone);
  if (!phone) {
    errors.phone = 'Phone number is required.';
  } else if (!phoneCharsValid || digitsOnly.length < 7 || digitsOnly.length > 15) {
    errors.phone = 'Enter a valid phone number (7 to 15 digits).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      full_name: fullName,
      email: email.toLowerCase(),
      age: Number(ageRaw),
      course,
      phone,
    },
  };
}

export async function fetchStudents() {
  const client = ensureClient();
  const { data, error } = await client
    .from(TABLE_NAME)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(formatSupabaseError(error));
  }
  return data || [];
}

export async function checkDuplicateEmail(email, excludeId = null) {
  const client = ensureClient();
  let query = client
    .from(TABLE_NAME)
    .select('id, email')
    .ilike('email', email.trim());

  if (excludeId) {
    query = query.neq('id', excludeId);
  }

  const { data, error } = await query.limit(1);
  if (error) {
    throw new Error(formatSupabaseError(error));
  }
  return Array.isArray(data) && data.length > 0;
}

export async function createStudent(values) {
  const client = ensureClient();
  const validation = validateStudentInput(values);
  if (!validation.isValid) {
    const firstMsg = Object.values(validation.errors)[0];
    throw new Error(firstMsg || 'Please fix the form validation errors.');
  }

  const exists = await checkDuplicateEmail(validation.sanitized.email);
  if (exists) {
    throw new Error('A student with this email address is already registered.');
  }

  const { data, error } = await client
    .from(TABLE_NAME)
    .insert([validation.sanitized])
    .select()
    .single();

  if (error) {
    throw new Error(formatSupabaseError(error));
  }
  return data;
}

export async function updateStudent(id, values) {
  const client = ensureClient();
  if (!id) {
    throw new Error('Missing student UUID for update.');
  }

  const validation = validateStudentInput(values);
  if (!validation.isValid) {
    const firstMsg = Object.values(validation.errors)[0];
    throw new Error(firstMsg || 'Please fix the form validation errors.');
  }

  const exists = await checkDuplicateEmail(validation.sanitized.email, id);
  if (exists) {
    throw new Error('Another student with this email address already exists.');
  }

  const { data, error } = await client
    .from(TABLE_NAME)
    .update(validation.sanitized)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(formatSupabaseError(error));
  }
  return data;
}

export async function deleteStudent(id) {
  const client = ensureClient();
  if (!id) {
    throw new Error('Missing student UUID for deletion.');
  }

  const { error } = await client.from(TABLE_NAME).delete().eq('id', id);

  if (error) {
    throw new Error(formatSupabaseError(error));
  }
  return true;
}
