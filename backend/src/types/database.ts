export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface GymTimings {
  mon_sat?: string;
  sun?: string;
  [dayOrRange: string]: string | undefined;
}

export type GalleryMediaType = 'photo' | 'panorama_360' | 'video';
export type EnquiryStatus = 'new' | 'contacted' | 'closed';
export type AdminRole = 'admin';

export interface Database {
  public: {
    Tables: {
      gyms: {
        Row: {
          id: string;
          name: string;
          slug: string;
          tagline: string | null;
          about: string | null;
          address: string | null;
          area: string | null;
          lat: number | null;
          lng: number | null;
          phone: string | null;
          whatsapp: string | null;
          logo_url: string | null;
          cover_image_url: string | null;
          theme_color: string;
          model_url: string | null;
          timings: GymTimings;
          is_featured: boolean;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          tagline?: string | null;
          about?: string | null;
          address?: string | null;
          area?: string | null;
          lat?: number | null;
          lng?: number | null;
          phone?: string | null;
          whatsapp?: string | null;
          logo_url?: string | null;
          cover_image_url?: string | null;
          theme_color?: string;
          model_url?: string | null;
          timings?: GymTimings;
          is_featured?: boolean;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          tagline?: string | null;
          about?: string | null;
          address?: string | null;
          area?: string | null;
          lat?: number | null;
          lng?: number | null;
          phone?: string | null;
          whatsapp?: string | null;
          logo_url?: string | null;
          cover_image_url?: string | null;
          theme_color?: string;
          model_url?: string | null;
          timings?: GymTimings;
          is_featured?: boolean;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      gym_admins: {
        Row: {
          user_id: string;
          gym_id: string;
          role: AdminRole;
          created_at: string;
        };
        Insert: {
          user_id: string;
          gym_id: string;
          role?: AdminRole;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          gym_id?: string;
          role?: AdminRole;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'gym_admins_gym_id_fkey';
            columns: ['gym_id'];
            isOneToOne: false;
            referencedRelation: 'gyms';
            referencedColumns: ['id'];
          },
        ];
      };
      facilities: {
        Row: {
          id: string;
          gym_id: string;
          name: string;
          icon: string;
          sort_order: number;
        };
        Insert: {
          id?: string;
          gym_id: string;
          name: string;
          icon?: string;
          sort_order?: number;
        };
        Update: {
          id?: string;
          gym_id?: string;
          name?: string;
          icon?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'facilities_gym_id_fkey';
            columns: ['gym_id'];
            isOneToOne: false;
            referencedRelation: 'gyms';
            referencedColumns: ['id'];
          },
        ];
      };
      plans: {
        Row: {
          id: string;
          gym_id: string;
          name: string;
          price: number;
          currency: string;
          duration_months: number;
          features: string[];
          is_popular: boolean;
          sort_order: number;
        };
        Insert: {
          id?: string;
          gym_id: string;
          name: string;
          price: number;
          currency?: string;
          duration_months: number;
          features?: string[];
          is_popular?: boolean;
          sort_order?: number;
        };
        Update: {
          id?: string;
          gym_id?: string;
          name?: string;
          price?: number;
          currency?: string;
          duration_months?: number;
          features?: string[];
          is_popular?: boolean;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'plans_gym_id_fkey';
            columns: ['gym_id'];
            isOneToOne: false;
            referencedRelation: 'gyms';
            referencedColumns: ['id'];
          },
        ];
      };
      trainers: {
        Row: {
          id: string;
          gym_id: string;
          name: string;
          speciality: string | null;
          experience: string | null;
          photo_url: string | null;
          sort_order: number;
        };
        Insert: {
          id?: string;
          gym_id: string;
          name: string;
          speciality?: string | null;
          experience?: string | null;
          photo_url?: string | null;
          sort_order?: number;
        };
        Update: {
          id?: string;
          gym_id?: string;
          name?: string;
          speciality?: string | null;
          experience?: string | null;
          photo_url?: string | null;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'trainers_gym_id_fkey';
            columns: ['gym_id'];
            isOneToOne: false;
            referencedRelation: 'gyms';
            referencedColumns: ['id'];
          },
        ];
      };
      classes: {
        Row: {
          id: string;
          gym_id: string;
          name: string;
          trainer_id: string | null;
          day: string;
          time: string;
          sort_order: number;
        };
        Insert: {
          id?: string;
          gym_id: string;
          name: string;
          trainer_id?: string | null;
          day: string;
          time: string;
          sort_order?: number;
        };
        Update: {
          id?: string;
          gym_id?: string;
          name?: string;
          trainer_id?: string | null;
          day?: string;
          time?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'classes_gym_id_fkey';
            columns: ['gym_id'];
            isOneToOne: false;
            referencedRelation: 'gyms';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'classes_trainer_id_fkey';
            columns: ['trainer_id'];
            isOneToOne: false;
            referencedRelation: 'trainers';
            referencedColumns: ['id'];
          },
        ];
      };
      gallery: {
        Row: {
          id: string;
          gym_id: string;
          url: string;
          type: GalleryMediaType;
          caption: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          gym_id: string;
          url: string;
          type?: GalleryMediaType;
          caption?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          gym_id?: string;
          url?: string;
          type?: GalleryMediaType;
          caption?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'gallery_gym_id_fkey';
            columns: ['gym_id'];
            isOneToOne: false;
            referencedRelation: 'gyms';
            referencedColumns: ['id'];
          },
        ];
      };
      offers: {
        Row: {
          id: string;
          gym_id: string;
          title: string;
          description: string | null;
          discount: string | null;
          code: string | null;
          valid_till: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          gym_id: string;
          title: string;
          description?: string | null;
          discount?: string | null;
          code?: string | null;
          valid_till?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          gym_id?: string;
          title?: string;
          description?: string | null;
          discount?: string | null;
          code?: string | null;
          valid_till?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'offers_gym_id_fkey';
            columns: ['gym_id'];
            isOneToOne: false;
            referencedRelation: 'gyms';
            referencedColumns: ['id'];
          },
        ];
      };
      enquiries: {
        Row: {
          id: string;
          gym_id: string;
          name: string;
          phone: string;
          message: string | null;
          plan_interest: string | null;
          status: EnquiryStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          gym_id: string;
          name: string;
          phone: string;
          message?: string | null;
          plan_interest?: string | null;
          status?: EnquiryStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          gym_id?: string;
          name?: string;
          phone?: string;
          message?: string | null;
          plan_interest?: string | null;
          status?: EnquiryStatus;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'enquiries_gym_id_fkey';
            columns: ['gym_id'];
            isOneToOne: false;
            referencedRelation: 'gyms';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      gym_directory: {
        Row: {
          id: string;
          name: string;
          slug: string;
          tagline: string | null;
          about: string | null;
          address: string | null;
          area: string | null;
          lat: number | null;
          lng: number | null;
          phone: string | null;
          whatsapp: string | null;
          logo_url: string | null;
          cover_image_url: string | null;
          theme_color: string;
          model_url: string | null;
          timings: GymTimings;
          is_featured: boolean;
          is_active: boolean;
          created_at: string;
          min_plan_price: number | null;
          max_plan_price: number | null;
          facility_names: string[];
          active_offers_count: number;
        };
        Relationships: [];
      };
    };
    Functions: {
      is_gym_admin: {
        Args: { g: string };
        Returns: boolean;
      };
      is_gym_active: {
        Args: { g: string };
        Returns: boolean;
      };
      search_gyms: {
        Args: {
          p_query?: string | null;
          p_area?: string | null;
          p_max_price?: number | null;
          p_facilities?: string[] | null;
          p_featured_only?: boolean;
        };
        Returns: Database['public']['Views']['gym_directory']['Row'][];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type Gym = Database['public']['Tables']['gyms']['Row'];
export type GymUpdate = Database['public']['Tables']['gyms']['Update'];
export type GymDirectoryItem = Database['public']['Views']['gym_directory']['Row'];
export type GymAdminMapping = Database['public']['Tables']['gym_admins']['Row'];
export type Facility = Database['public']['Tables']['facilities']['Row'];
export type Plan = Database['public']['Tables']['plans']['Row'];
export type Trainer = Database['public']['Tables']['trainers']['Row'];
export type GymClass = Database['public']['Tables']['classes']['Row'];
export type GalleryItem = Database['public']['Tables']['gallery']['Row'];
export type Offer = Database['public']['Tables']['offers']['Row'];
export type Enquiry = Database['public']['Tables']['enquiries']['Row'];

export interface GymClassWithTrainer extends GymClass {
  trainer: Pick<Trainer, 'id' | 'name'> | null;
}

export interface GymWithDetails extends Gym {
  facilities: Facility[];
  plans: Plan[];
  trainers: Trainer[];
  classes: GymClassWithTrainer[];
  gallery: GalleryItem[];
  offers: Offer[];
}

export interface GymSearchFilters {
  query?: string;
  area?: string;
  maxPrice?: number;
  facilities?: string[];
  featuredOnly?: boolean;
}
