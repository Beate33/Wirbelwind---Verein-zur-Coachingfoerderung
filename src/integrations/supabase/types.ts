export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      coach_bewerbungen: {
        Row: {
          created_at: string
          datenschutz: boolean
          email: string
          erfahrung_jahre: string | null
          id: string
          karte_einwilligung: boolean
          nachname: string
          ort: string
          plz: string
          qualifikation: string
          schwerpunkt: string
          strasse: string | null
          stundensatz: string | null
          telefon: string | null
          ueber_mich: string | null
          vorname: string
          website: string | null
          zielgruppen: string | null
        }
        Insert: {
          created_at?: string
          datenschutz?: boolean
          email: string
          erfahrung_jahre?: string | null
          id?: string
          karte_einwilligung?: boolean
          nachname: string
          ort: string
          plz: string
          qualifikation: string
          schwerpunkt: string
          strasse?: string | null
          stundensatz?: string | null
          telefon?: string | null
          ueber_mich?: string | null
          vorname: string
          website?: string | null
          zielgruppen?: string | null
        }
        Update: {
          created_at?: string
          datenschutz?: boolean
          email?: string
          erfahrung_jahre?: string | null
          id?: string
          karte_einwilligung?: boolean
          nachname?: string
          ort?: string
          plz?: string
          qualifikation?: string
          schwerpunkt?: string
          strasse?: string | null
          stundensatz?: string | null
          telefon?: string | null
          ueber_mich?: string | null
          vorname?: string
          website?: string | null
          zielgruppen?: string | null
        }
        Relationships: []
      }
      coach_profile: {
        Row: {
          created_at: string
          email: string
          freigeschaltet: boolean
          iban: string
          kontoinhaber: string
          nachname: string
          ort: string | null
          user_id: string
          vorname: string
        }
        Insert: {
          created_at?: string
          email: string
          freigeschaltet?: boolean
          iban: string
          kontoinhaber: string
          nachname: string
          ort?: string | null
          user_id: string
          vorname: string
        }
        Update: {
          created_at?: string
          email?: string
          freigeschaltet?: boolean
          iban?: string
          kontoinhaber?: string
          nachname?: string
          ort?: string | null
          user_id?: string
          vorname?: string
        }
        Relationships: []
      }
      coaching_anfragen: {
        Row: {
          anliegen_fuer: string
          created_at: string
          datenschutz: boolean
          email: string
          id: string
          nachricht: string
          name: string
          telefon: string | null
          thema: string
        }
        Insert: {
          anliegen_fuer: string
          created_at?: string
          datenschutz?: boolean
          email: string
          id?: string
          nachricht: string
          name: string
          telefon?: string | null
          thema: string
        }
        Update: {
          anliegen_fuer?: string
          created_at?: string
          datenschutz?: boolean
          email?: string
          id?: string
          nachricht?: string
          name?: string
          telefon?: string | null
          thema?: string
        }
        Relationships: []
      }
      einstellungen: {
        Row: {
          id: number
          updated_at: string
          zuschuss_satz: number
        }
        Insert: {
          id?: number
          updated_at?: string
          zuschuss_satz?: number
        }
        Update: {
          id?: number
          updated_at?: string
          zuschuss_satz?: number
        }
        Relationships: []
      }
      foerderantraege: {
        Row: {
          aktenzeichen: string
          anliegen: string
          created_at: string
          datenschutz: boolean
          email: string
          id: string
          kind_alter: number | null
          kind_vorname: string
          kontakt_name: string
          nachweis_pfad: string | null
          notiz: string | null
          ort: string
          plz: string
          status: string
          telefon: string | null
          wunsch_coach: string | null
        }
        Insert: {
          aktenzeichen: string
          anliegen: string
          created_at?: string
          datenschutz?: boolean
          email: string
          id?: string
          kind_alter?: number | null
          kind_vorname: string
          kontakt_name: string
          nachweis_pfad?: string | null
          notiz?: string | null
          ort: string
          plz: string
          status?: string
          telefon?: string | null
          wunsch_coach?: string | null
        }
        Update: {
          aktenzeichen?: string
          anliegen?: string
          created_at?: string
          datenschutz?: boolean
          email?: string
          id?: string
          kind_alter?: number | null
          kind_vorname?: string
          kontakt_name?: string
          nachweis_pfad?: string | null
          notiz?: string | null
          ort?: string
          plz?: string
          status?: string
          telefon?: string | null
          wunsch_coach?: string | null
        }
        Relationships: []
      }
      mitgliedsantraege: {
        Row: {
          beitrag_jaehrlich: number | null
          created_at: string
          datenschutz: boolean
          email: string
          erklaerung_datum: string | null
          erklaerung_ort: string | null
          geburtsdatum: string | null
          id: string
          karte_freigegeben: boolean
          karte_lat: number | null
          karte_lng: number | null
          karte_name: boolean
          karte_ort: boolean
          karte_qualifikation: boolean
          karte_sichtbar: boolean
          karte_website: boolean
          mitgliedschaft: string
          nachname: string
          nachricht: string | null
          notiz: string | null
          ort: string
          plz: string
          qualifikation_ipe: boolean
          qualifikation_nachweis: string | null
          qualifikation_nachweis_pfad: string | null
          qualifikation_rit: boolean
          satzung_akzeptiert: boolean
          sepa_erteilt: boolean
          sepa_iban: string | null
          sepa_kontoinhaber: string | null
          status: string
          strasse: string
          telefon: string | null
          trainer_eintrag_gewuenscht: boolean
          unterschrift_name: string | null
          vorname: string
          website: string | null
        }
        Insert: {
          beitrag_jaehrlich?: number | null
          created_at?: string
          datenschutz?: boolean
          email: string
          erklaerung_datum?: string | null
          erklaerung_ort?: string | null
          geburtsdatum?: string | null
          id?: string
          karte_freigegeben?: boolean
          karte_lat?: number | null
          karte_lng?: number | null
          karte_name?: boolean
          karte_ort?: boolean
          karte_qualifikation?: boolean
          karte_sichtbar?: boolean
          karte_website?: boolean
          mitgliedschaft: string
          nachname: string
          nachricht?: string | null
          notiz?: string | null
          ort: string
          plz: string
          qualifikation_ipe?: boolean
          qualifikation_nachweis?: string | null
          qualifikation_nachweis_pfad?: string | null
          qualifikation_rit?: boolean
          satzung_akzeptiert?: boolean
          sepa_erteilt?: boolean
          sepa_iban?: string | null
          sepa_kontoinhaber?: string | null
          status?: string
          strasse: string
          telefon?: string | null
          trainer_eintrag_gewuenscht?: boolean
          unterschrift_name?: string | null
          vorname: string
          website?: string | null
        }
        Update: {
          beitrag_jaehrlich?: number | null
          created_at?: string
          datenschutz?: boolean
          email?: string
          erklaerung_datum?: string | null
          erklaerung_ort?: string | null
          geburtsdatum?: string | null
          id?: string
          karte_freigegeben?: boolean
          karte_lat?: number | null
          karte_lng?: number | null
          karte_name?: boolean
          karte_ort?: boolean
          karte_qualifikation?: boolean
          karte_sichtbar?: boolean
          karte_website?: boolean
          mitgliedschaft?: string
          nachname?: string
          nachricht?: string | null
          notiz?: string | null
          ort?: string
          plz?: string
          qualifikation_ipe?: boolean
          qualifikation_nachweis?: string | null
          qualifikation_nachweis_pfad?: string | null
          qualifikation_rit?: boolean
          satzung_akzeptiert?: boolean
          sepa_erteilt?: boolean
          sepa_iban?: string | null
          sepa_kontoinhaber?: string | null
          status?: string
          strasse?: string
          telefon?: string | null
          trainer_eintrag_gewuenscht?: boolean
          unterschrift_name?: string | null
          vorname?: string
          website?: string | null
        }
        Relationships: []
      }
      spenden: {
        Row: {
          bestaetigt_am: string | null
          bestaetigung_nr: number | null
          betrag: number
          created_at: string
          id: string
          nachname: string
          ort: string
          plz: string
          strasse: string
          verzicht_aufwand: boolean
          vorname: string
          zuwendungsdatum: string
        }
        Insert: {
          bestaetigt_am?: string | null
          bestaetigung_nr?: number | null
          betrag: number
          created_at?: string
          id?: string
          nachname: string
          ort: string
          plz: string
          strasse: string
          verzicht_aufwand?: boolean
          vorname: string
          zuwendungsdatum: string
        }
        Update: {
          bestaetigt_am?: string | null
          bestaetigung_nr?: number | null
          betrag?: number
          created_at?: string
          id?: string
          nachname?: string
          ort?: string
          plz?: string
          strasse?: string
          verzicht_aufwand?: boolean
          vorname?: string
          zuwendungsdatum?: string
        }
        Relationships: []
      }
      status_protokoll: {
        Row: {
          alter_status: string | null
          created_at: string
          datensatz_id: string
          geaendert_von: string | null
          id: string
          neuer_status: string | null
          tabelle: string
        }
        Insert: {
          alter_status?: string | null
          created_at?: string
          datensatz_id: string
          geaendert_von?: string | null
          id?: string
          neuer_status?: string | null
          tabelle: string
        }
        Update: {
          alter_status?: string | null
          created_at?: string
          datensatz_id?: string
          geaendert_von?: string | null
          id?: string
          neuer_status?: string | null
          tabelle?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vereins_einstellungen: {
        Row: {
          bescheid_art: string
          bescheid_datum: string | null
          finanzamt: string | null
          id: number
          letzte_nummer: number
          maschinell_angezeigt: boolean
          ort: string | null
          steuernummer: string | null
          unterschrift_pfad: string | null
          unterzeichner: string | null
          updated_at: string
          veranlagungszeitraum: string | null
          zweck: string | null
        }
        Insert: {
          bescheid_art?: string
          bescheid_datum?: string | null
          finanzamt?: string | null
          id?: number
          letzte_nummer?: number
          maschinell_angezeigt?: boolean
          ort?: string | null
          steuernummer?: string | null
          unterschrift_pfad?: string | null
          unterzeichner?: string | null
          updated_at?: string
          veranlagungszeitraum?: string | null
          zweck?: string | null
        }
        Update: {
          bescheid_art?: string
          bescheid_datum?: string | null
          finanzamt?: string | null
          id?: number
          letzte_nummer?: number
          maschinell_angezeigt?: boolean
          ort?: string | null
          steuernummer?: string | null
          unterschrift_pfad?: string | null
          unterzeichner?: string | null
          updated_at?: string
          veranlagungszeitraum?: string | null
          zweck?: string | null
        }
        Relationships: []
      }
      zuschuss_einreichungen: {
        Row: {
          aktenzeichen: string
          coach_id: string
          created_at: string
          foerderantrag_id: string | null
          id: string
          notiz: string | null
          rechnung_pfad: string
          rechnungsbetrag: number
          rechnungsdatum: string
          rechnungsnummer: string
          status: string
          zuschuss_betrag: number | null
          zuschuss_satz: number | null
        }
        Insert: {
          aktenzeichen: string
          coach_id: string
          created_at?: string
          foerderantrag_id?: string | null
          id?: string
          notiz?: string | null
          rechnung_pfad: string
          rechnungsbetrag: number
          rechnungsdatum: string
          rechnungsnummer: string
          status?: string
          zuschuss_betrag?: number | null
          zuschuss_satz?: number | null
        }
        Update: {
          aktenzeichen?: string
          coach_id?: string
          created_at?: string
          foerderantrag_id?: string | null
          id?: string
          notiz?: string | null
          rechnung_pfad?: string
          rechnungsbetrag?: number
          rechnungsdatum?: string
          rechnungsnummer?: string
          status?: string
          zuschuss_betrag?: number | null
          zuschuss_satz?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "zuschuss_einreichungen_foerderantrag_id_fkey"
            columns: ["foerderantrag_id"]
            isOneToOne: false
            referencedRelation: "foerderantraege"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      oeffentliche_coaches: {
        Args: never
        Returns: {
          kinder_jugendcoach: boolean
          lat: number
          lng: number
          name: string
          ort: string
          reflexintegration: boolean
          website: string
        }[]
      }
      vergib_bestaetigungsnummer: {
        Args: { _spende_id: string }
        Returns: number
      }
    }
    Enums: {
      app_role: "admin" | "vorstand"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "vorstand"],
    },
  },
} as const
