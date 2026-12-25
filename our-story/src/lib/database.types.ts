
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "activity_logs": {
                  Row: {
                    "action": string,"actor_id": string | null,"actor_name": string | null,"changes": Json | null,"couple_id": string,"created_at": string,"entity": string,"entity_id": string | null,"id": number,"label": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor_id"?: string | null,"actor_name"?: string | null,"changes"?: Json | null,"couple_id": string,"created_at"?: string,"entity": string,"entity_id"?: string | null,"id"?: never,"label"?: string | null
                  }
                  Update: {
                    "action"?: string,"actor_id"?: string | null,"actor_name"?: string | null,"changes"?: Json | null,"couple_id"?: string,"created_at"?: string,"entity"?: string,"entity_id"?: string | null,"id"?: never,"label"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "activity_logs_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    }
                  ]
                },"budget_categories": {
                  Row: {
                    "couple_id": string,"created_at": string,"created_by": string | null,"id": string,"name": string,"planned_amount": number | null,"project": string,"sort": number,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"name": string,"planned_amount"?: number | null,"project": string,"sort"?: number,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"name"?: string,"planned_amount"?: number | null,"project"?: string,"sort"?: number,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "budget_categories_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "budget_categories_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "budget_categories_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"checklist_items": {
                  Row: {
                    "couple_id": string,"created_at": string,"created_by": string | null,"done": boolean,"id": string,"list": string,"owner_id": string | null,"sort": number,"title": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"done"?: boolean,"id"?: string,"list": string,"owner_id"?: string | null,"sort"?: number,"title": string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"done"?: boolean,"id"?: string,"list"?: string,"owner_id"?: string | null,"sort"?: number,"title"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "checklist_items_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "checklist_items_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "checklist_items_owner_id_fkey"
      columns: ["owner_id"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "checklist_items_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"couple_invites": {
                  Row: {
                    "accepted_at": string | null,"couple_id": string,"created_at": string,"expires_at": string,"id": string,"invited_by": string | null,"token": string
                  }
                  ComputedFields: never
                  Insert: {
                    "accepted_at"?: string | null,"couple_id": string,"created_at"?: string,"expires_at"?: string,"id"?: string,"invited_by"?: string | null,"token"?: string
                  }
                  Update: {
                    "accepted_at"?: string | null,"couple_id"?: string,"created_at"?: string,"expires_at"?: string,"id"?: string,"invited_by"?: string | null,"token"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "couple_invites_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    }
                  ]
                },"couple_members": {
                  Row: {
                    "couple_id": string,"dashboard_config": NonNullable<Json>,"joined_at": string,"monthly_target": number | null,"notification_prefs": NonNullable<Json>,"role": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "couple_id": string,"dashboard_config"?: NonNullable<Json>,"joined_at"?: string,"monthly_target"?: number | null,"notification_prefs"?: NonNullable<Json>,"role"?: string | null,"user_id": string
                  }
                  Update: {
                    "couple_id"?: string,"dashboard_config"?: NonNullable<Json>,"joined_at"?: string,"monthly_target"?: number | null,"notification_prefs"?: NonNullable<Json>,"role"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "couple_members_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "couple_members_user_id_fkey"
      columns: ["user_id"]
isOneToOne: true
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"couples": {
                  Row: {
                    "annual_savings_target": number | null,"bride_name": string | null,"created_at": string,"created_by": string | null,"engagement_date": string | null,"groom_name": string | null,"home_budget": number | null,"honeymoon_budget": number | null,"honeymoon_destination": string | null,"id": string,"initial_budget": number | null,"monthly_savings_target": number | null,"name": string,"onboarding_done": boolean,"onboarding_step": number,"savings_goal": number | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "annual_savings_target"?: number | null,"bride_name"?: string | null,"created_at"?: string,"created_by"?: string | null,"engagement_date"?: string | null,"groom_name"?: string | null,"home_budget"?: number | null,"honeymoon_budget"?: number | null,"honeymoon_destination"?: string | null,"id"?: string,"initial_budget"?: number | null,"monthly_savings_target"?: number | null,"name"?: string,"onboarding_done"?: boolean,"onboarding_step"?: number,"savings_goal"?: number | null,"updated_at"?: string
                  }
                  Update: {
                    "annual_savings_target"?: number | null,"bride_name"?: string | null,"created_at"?: string,"created_by"?: string | null,"engagement_date"?: string | null,"groom_name"?: string | null,"home_budget"?: number | null,"honeymoon_budget"?: number | null,"honeymoon_destination"?: string | null,"id"?: string,"initial_budget"?: number | null,"monthly_savings_target"?: number | null,"name"?: string,"onboarding_done"?: boolean,"onboarding_step"?: number,"savings_goal"?: number | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"day_contacts": {
                  Row: {
                    "couple_id": string,"created_at": string,"created_by": string | null,"emergency": boolean,"id": string,"name": string,"phone": string,"role": string | null,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"emergency"?: boolean,"id"?: string,"name": string,"phone": string,"role"?: string | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"emergency"?: boolean,"id"?: string,"name"?: string,"phone"?: string,"role"?: string | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "day_contacts_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "day_contacts_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "day_contacts_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"documents": {
                  Row: {
                    "booking_id": string | null,"category_id": string | null,"contract_id": string | null,"couple_id": string,"created_at": string,"created_by": string | null,"expires_on": string | null,"file_name": string | null,"file_path": string,"file_size": number | null,"folder": string | null,"home_item_id": string | null,"id": string,"kind": string,"mime_type": string | null,"notes": string | null,"quote_id": string | null,"task_id": string | null,"title": string,"transaction_id": string | null,"updated_at": string,"updated_by": string | null,"vendor_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "booking_id"?: string | null,"category_id"?: string | null,"contract_id"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"expires_on"?: string | null,"file_name"?: string | null,"file_path": string,"file_size"?: number | null,"folder"?: string | null,"home_item_id"?: string | null,"id"?: string,"kind"?: string,"mime_type"?: string | null,"notes"?: string | null,"quote_id"?: string | null,"task_id"?: string | null,"title": string,"transaction_id"?: string | null,"updated_at"?: string,"updated_by"?: string | null,"vendor_id"?: string | null
                  }
                  Update: {
                    "booking_id"?: string | null,"category_id"?: string | null,"contract_id"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"expires_on"?: string | null,"file_name"?: string | null,"file_path"?: string,"file_size"?: number | null,"folder"?: string | null,"home_item_id"?: string | null,"id"?: string,"kind"?: string,"mime_type"?: string | null,"notes"?: string | null,"quote_id"?: string | null,"task_id"?: string | null,"title"?: string,"transaction_id"?: string | null,"updated_at"?: string,"updated_by"?: string | null,"vendor_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "documents_booking_id_fkey"
      columns: ["couple_id","booking_id"]
isOneToOne: false
      referencedRelation: "honeymoon_bookings"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "documents_category_id_fkey"
      columns: ["couple_id","category_id"]
isOneToOne: false
      referencedRelation: "budget_categories"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "documents_contract_id_fkey"
      columns: ["couple_id","contract_id"]
isOneToOne: false
      referencedRelation: "vendor_contracts"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "documents_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "documents_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "documents_home_item_id_fkey"
      columns: ["couple_id","home_item_id"]
isOneToOne: false
      referencedRelation: "home_items"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "documents_quote_id_fkey"
      columns: ["couple_id","quote_id"]
isOneToOne: false
      referencedRelation: "vendor_quotes"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "documents_task_id_fkey"
      columns: ["couple_id","task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "documents_transaction_id_fkey"
      columns: ["couple_id","transaction_id"]
isOneToOne: false
      referencedRelation: "financial_transactions"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "documents_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "documents_vendor_id_fkey"
      columns: ["couple_id","vendor_id"]
isOneToOne: false
      referencedRelation: "vendors"
      referencedColumns: ["couple_id","id"]
    }
                  ]
                },"financial_goals": {
                  Row: {
                    "couple_id": string,"created_at": string,"created_by": string | null,"deadline": string | null,"id": string,"initial_amount": number,"kind": string,"name": string,"notes": string | null,"target_amount": number,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"deadline"?: string | null,"id"?: string,"initial_amount"?: number,"kind"?: string,"name": string,"notes"?: string | null,"target_amount": number,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"deadline"?: string | null,"id"?: string,"initial_amount"?: number,"kind"?: string,"name"?: string,"notes"?: string | null,"target_amount"?: number,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "financial_goals_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "financial_goals_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "financial_goals_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"financial_transactions": {
                  Row: {
                    "amount": number,"booking_id": string | null,"category_id": string | null,"contract_id": string | null,"couple_id": string,"created_at": string,"created_by": string | null,"date": string,"description": string,"from_savings": boolean,"home_item_id": string | null,"id": string,"installment_id": string | null,"notes": string | null,"payment_method": string | null,"planned_expense_id": string | null,"project": string,"recurrence": string,"responsible_id": string | null,"series_id": string | null,"series_number": number | null,"series_total": number | null,"status": string,"type": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"booking_id"?: string | null,"category_id"?: string | null,"contract_id"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"date": string,"description": string,"from_savings"?: boolean,"home_item_id"?: string | null,"id"?: string,"installment_id"?: string | null,"notes"?: string | null,"payment_method"?: string | null,"planned_expense_id"?: string | null,"project"?: string,"recurrence"?: string,"responsible_id"?: string | null,"series_id"?: string | null,"series_number"?: number | null,"series_total"?: number | null,"status"?: string,"type"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "amount"?: number,"booking_id"?: string | null,"category_id"?: string | null,"contract_id"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"date"?: string,"description"?: string,"from_savings"?: boolean,"home_item_id"?: string | null,"id"?: string,"installment_id"?: string | null,"notes"?: string | null,"payment_method"?: string | null,"planned_expense_id"?: string | null,"project"?: string,"recurrence"?: string,"responsible_id"?: string | null,"series_id"?: string | null,"series_number"?: number | null,"series_total"?: number | null,"status"?: string,"type"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "financial_transactions_booking_id_fkey"
      columns: ["couple_id","booking_id"]
isOneToOne: false
      referencedRelation: "honeymoon_bookings"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "financial_transactions_category_id_fkey"
      columns: ["couple_id","category_id"]
isOneToOne: false
      referencedRelation: "budget_categories"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "financial_transactions_contract_id_fkey"
      columns: ["couple_id","contract_id"]
isOneToOne: false
      referencedRelation: "vendor_contracts"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "financial_transactions_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "financial_transactions_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "financial_transactions_home_item_id_fkey"
      columns: ["couple_id","home_item_id"]
isOneToOne: false
      referencedRelation: "home_items"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "financial_transactions_installment_id_fkey"
      columns: ["couple_id","installment_id"]
isOneToOne: false
      referencedRelation: "installments"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "financial_transactions_planned_expense_id_fkey"
      columns: ["couple_id","planned_expense_id"]
isOneToOne: false
      referencedRelation: "planned_expenses"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "financial_transactions_responsible_id_fkey"
      columns: ["responsible_id"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "financial_transactions_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"gift_lists": {
                  Row: {
                    "couple_id": string,"created_at": string,"created_by": string | null,"delivery_note": string | null,"event_date": string | null,"id": string,"kind": string,"message": string | null,"opens_on": string | null,"place": string | null,"published": boolean,"title": string,"token": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"delivery_note"?: string | null,"event_date"?: string | null,"id"?: string,"kind": string,"message"?: string | null,"opens_on"?: string | null,"place"?: string | null,"published"?: boolean,"title": string,"token"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"delivery_note"?: string | null,"event_date"?: string | null,"id"?: string,"kind"?: string,"message"?: string | null,"opens_on"?: string | null,"place"?: string | null,"published"?: boolean,"title"?: string,"token"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "gift_lists_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "gift_lists_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "gift_lists_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"gift_offers": {
                  Row: {
                    "available": boolean,"checked_at": string,"couple_id": string,"coupon_amount": number | null,"coupon_code": string | null,"coupon_note": string | null,"coupon_percent": number | null,"coupon_until": string | null,"created_at": string,"created_by": string | null,"external_id": string | null,"gift_id": string,"id": string,"list_price": number | null,"lowest_price": number | null,"price": number | null,"source": string,"store": string,"title": string | null,"updated_at": string,"updated_by": string | null,"url": string
                  }
                  ComputedFields: never
                  Insert: {
                    "available"?: boolean,"checked_at"?: string,"couple_id"?: string,"coupon_amount"?: number | null,"coupon_code"?: string | null,"coupon_note"?: string | null,"coupon_percent"?: number | null,"coupon_until"?: string | null,"created_at"?: string,"created_by"?: string | null,"external_id"?: string | null,"gift_id": string,"id"?: string,"list_price"?: number | null,"lowest_price"?: number | null,"price"?: number | null,"source"?: string,"store": string,"title"?: string | null,"updated_at"?: string,"updated_by"?: string | null,"url": string
                  }
                  Update: {
                    "available"?: boolean,"checked_at"?: string,"couple_id"?: string,"coupon_amount"?: number | null,"coupon_code"?: string | null,"coupon_note"?: string | null,"coupon_percent"?: number | null,"coupon_until"?: string | null,"created_at"?: string,"created_by"?: string | null,"external_id"?: string | null,"gift_id"?: string,"id"?: string,"list_price"?: number | null,"lowest_price"?: number | null,"price"?: number | null,"source"?: string,"store"?: string,"title"?: string | null,"updated_at"?: string,"updated_by"?: string | null,"url"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "gift_offers_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "gift_offers_couple_id_gift_id_fkey"
      columns: ["couple_id","gift_id"]
isOneToOne: false
      referencedRelation: "gifts"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "gift_offers_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "gift_offers_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"gift_reservations": {
                  Row: {
                    "couple_id": string,"created_at": string,"created_by": string | null,"gift_id": string,"id": string,"message": string | null,"name": string,"quantity": number,"thanked": boolean,"token": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"gift_id": string,"id"?: string,"message"?: string | null,"name": string,"quantity"?: number,"thanked"?: boolean,"token"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"gift_id"?: string,"id"?: string,"message"?: string | null,"name"?: string,"quantity"?: number,"thanked"?: boolean,"token"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "gift_reservations_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "gift_reservations_couple_id_gift_id_fkey"
      columns: ["couple_id","gift_id"]
isOneToOne: false
      referencedRelation: "gifts"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "gift_reservations_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "gift_reservations_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"gifts": {
                  Row: {
                    "couple_id": string,"created_at": string,"created_by": string | null,"details": string | null,"home_item_id": string | null,"id": string,"image_url": string | null,"list_id": string,"name": string,"priority": string,"quantity": number,"received": boolean,"target_price": number | null,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"details"?: string | null,"home_item_id"?: string | null,"id"?: string,"image_url"?: string | null,"list_id": string,"name": string,"priority"?: string,"quantity"?: number,"received"?: boolean,"target_price"?: number | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"details"?: string | null,"home_item_id"?: string | null,"id"?: string,"image_url"?: string | null,"list_id"?: string,"name"?: string,"priority"?: string,"quantity"?: number,"received"?: boolean,"target_price"?: number | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "gifts_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "gifts_couple_id_home_item_id_fkey"
      columns: ["couple_id","home_item_id"]
isOneToOne: false
      referencedRelation: "home_items"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "gifts_couple_id_list_id_fkey"
      columns: ["couple_id","list_id"]
isOneToOne: false
      referencedRelation: "gift_lists"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "gifts_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "gifts_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"guest_groups": {
                  Row: {
                    "couple_id": string,"created_at": string,"created_by": string | null,"id": string,"name": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"name": string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"name"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "guest_groups_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "guest_groups_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "guest_groups_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"guests": {
                  Row: {
                    "accessibility": string | null,"category": string | null,"children": number,"companions": number,"couple_id": string,"created_at": string,"created_by": string | null,"dietary": string | null,"email": string | null,"group_id": string | null,"id": string,"is_child": boolean,"name": string,"notes": string | null,"phone": string | null,"rsvp": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "accessibility"?: string | null,"category"?: string | null,"children"?: number,"companions"?: number,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"dietary"?: string | null,"email"?: string | null,"group_id"?: string | null,"id"?: string,"is_child"?: boolean,"name": string,"notes"?: string | null,"phone"?: string | null,"rsvp"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "accessibility"?: string | null,"category"?: string | null,"children"?: number,"companions"?: number,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"dietary"?: string | null,"email"?: string | null,"group_id"?: string | null,"id"?: string,"is_child"?: boolean,"name"?: string,"notes"?: string | null,"phone"?: string | null,"rsvp"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "guests_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "guests_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "guests_group_id_fkey"
      columns: ["couple_id","group_id"]
isOneToOne: false
      referencedRelation: "guest_groups"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "guests_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"home_item_quotes": {
                  Row: {
                    "consulted_at": string,"couple_id": string,"created_at": string,"created_by": string | null,"home_item_id": string,"id": string,"link": string | null,"price": number,"product": string | null,"store": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "consulted_at"?: string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"home_item_id": string,"id"?: string,"link"?: string | null,"price": number,"product"?: string | null,"store": string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "consulted_at"?: string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"home_item_id"?: string,"id"?: string,"link"?: string | null,"price"?: number,"product"?: string | null,"store"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "home_item_quotes_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "home_item_quotes_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "home_item_quotes_home_item_id_fkey"
      columns: ["couple_id","home_item_id"]
isOneToOne: false
      referencedRelation: "home_items"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "home_item_quotes_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"home_items": {
                  Row: {
                    "category_id": string | null,"couple_id": string,"created_at": string,"created_by": string | null,"delivery_on": string | null,"id": string,"kind": string,"link": string | null,"name": string,"notes": string | null,"price": number | null,"priority": string,"product": string | null,"quantity": number,"room": string,"status": string,"store": string | null,"updated_at": string,"updated_by": string | null,"warranty_until": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"delivery_on"?: string | null,"id"?: string,"kind"?: string,"link"?: string | null,"name": string,"notes"?: string | null,"price"?: number | null,"priority"?: string,"product"?: string | null,"quantity"?: number,"room"?: string,"status"?: string,"store"?: string | null,"updated_at"?: string,"updated_by"?: string | null,"warranty_until"?: string | null
                  }
                  Update: {
                    "category_id"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"delivery_on"?: string | null,"id"?: string,"kind"?: string,"link"?: string | null,"name"?: string,"notes"?: string | null,"price"?: number | null,"priority"?: string,"product"?: string | null,"quantity"?: number,"room"?: string,"status"?: string,"store"?: string | null,"updated_at"?: string,"updated_by"?: string | null,"warranty_until"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "home_items_category_id_fkey"
      columns: ["couple_id","category_id"]
isOneToOne: false
      referencedRelation: "budget_categories"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "home_items_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "home_items_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "home_items_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"honeymoon_bookings": {
                  Row: {
                    "address": string | null,"cancel_until": string | null,"category_id": string | null,"confirmation_code": string | null,"consulted_at": string | null,"couple_id": string,"created_at": string,"created_by": string | null,"currency": string,"ends_on": string | null,"exchange_rate": number | null,"id": string,"kind": string,"lat": number | null,"lng": number | null,"notes": string | null,"price": number | null,"price_brl": number | null,"provider": string | null,"source": string | null,"source_url": string | null,"stage": string,"start_time": string | null,"starts_on": string | null,"title": string,"trip_id": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"cancel_until"?: string | null,"category_id"?: string | null,"confirmation_code"?: string | null,"consulted_at"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"currency"?: string,"ends_on"?: string | null,"exchange_rate"?: number | null,"id"?: string,"kind": string,"lat"?: number | null,"lng"?: number | null,"notes"?: string | null,"price"?: number | null,"price_brl"?: never,"provider"?: string | null,"source"?: string | null,"source_url"?: string | null,"stage"?: string,"start_time"?: string | null,"starts_on"?: string | null,"title": string,"trip_id": string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "address"?: string | null,"cancel_until"?: string | null,"category_id"?: string | null,"confirmation_code"?: string | null,"consulted_at"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"currency"?: string,"ends_on"?: string | null,"exchange_rate"?: number | null,"id"?: string,"kind"?: string,"lat"?: number | null,"lng"?: number | null,"notes"?: string | null,"price"?: number | null,"price_brl"?: never,"provider"?: string | null,"source"?: string | null,"source_url"?: string | null,"stage"?: string,"start_time"?: string | null,"starts_on"?: string | null,"title"?: string,"trip_id"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "honeymoon_bookings_category_id_fkey"
      columns: ["couple_id","category_id"]
isOneToOne: false
      referencedRelation: "budget_categories"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "honeymoon_bookings_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "honeymoon_bookings_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "honeymoon_bookings_trip_id_fkey"
      columns: ["couple_id","trip_id"]
isOneToOne: false
      referencedRelation: "honeymoon_trips"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "honeymoon_bookings_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"honeymoon_itinerary": {
                  Row: {
                    "city": string | null,"couple_id": string,"created_at": string,"created_by": string | null,"day": number,"done": boolean,"id": string,"lat": number | null,"lng": number | null,"missions": number,"notes": string | null,"optional": boolean,"place": string | null,"sort": number,"start_time": string | null,"title": string,"trip_id": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "city"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"day": number,"done"?: boolean,"id"?: string,"lat"?: number | null,"lng"?: number | null,"missions"?: number,"notes"?: string | null,"optional"?: boolean,"place"?: string | null,"sort"?: number,"start_time"?: string | null,"title": string,"trip_id": string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "city"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"day"?: number,"done"?: boolean,"id"?: string,"lat"?: number | null,"lng"?: number | null,"missions"?: number,"notes"?: string | null,"optional"?: boolean,"place"?: string | null,"sort"?: number,"start_time"?: string | null,"title"?: string,"trip_id"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "honeymoon_itinerary_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "honeymoon_itinerary_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "honeymoon_itinerary_trip_id_fkey"
      columns: ["couple_id","trip_id"]
isOneToOne: false
      referencedRelation: "honeymoon_trips"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "honeymoon_itinerary_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"honeymoon_prices": {
                  Row: {
                    "consulted_at": string,"couple_id": string,"created_at": string,"created_by": string | null,"currency": string,"id": string,"item": string,"kind": string,"notes": string | null,"option_name": string | null,"price": number,"source": string,"source_url": string | null,"trip_id": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "consulted_at"?: string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"currency"?: string,"id"?: string,"item": string,"kind"?: string,"notes"?: string | null,"option_name"?: string | null,"price": number,"source": string,"source_url"?: string | null,"trip_id": string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "consulted_at"?: string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"currency"?: string,"id"?: string,"item"?: string,"kind"?: string,"notes"?: string | null,"option_name"?: string | null,"price"?: number,"source"?: string,"source_url"?: string | null,"trip_id"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "honeymoon_prices_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "honeymoon_prices_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "honeymoon_prices_trip_id_fkey"
      columns: ["couple_id","trip_id"]
isOneToOne: false
      referencedRelation: "honeymoon_trips"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "honeymoon_prices_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"honeymoon_trips": {
                  Row: {
                    "adults": number,"budget_comfort": number | null,"budget_economy": number | null,"couple_id": string,"created_at": string,"created_by": string | null,"days": number | null,"destinations": string | null,"emergency_reserve": number | null,"end_date": string | null,"id": string,"name": string,"period_note": string | null,"premises": string | null,"start_date": string | null,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "adults"?: number,"budget_comfort"?: number | null,"budget_economy"?: number | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"days"?: number | null,"destinations"?: string | null,"emergency_reserve"?: number | null,"end_date"?: string | null,"id"?: string,"name": string,"period_note"?: string | null,"premises"?: string | null,"start_date"?: string | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "adults"?: number,"budget_comfort"?: number | null,"budget_economy"?: number | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"days"?: number | null,"destinations"?: string | null,"emergency_reserve"?: number | null,"end_date"?: string | null,"id"?: string,"name"?: string,"period_note"?: string | null,"premises"?: string | null,"start_date"?: string | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "honeymoon_trips_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "honeymoon_trips_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "honeymoon_trips_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"inspiration_comments": {
                  Row: {
                    "body": string,"couple_id": string,"created_at": string,"created_by": string | null,"id": string,"image_id": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"image_id": string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "body"?: string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"image_id"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "inspiration_comments_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "inspiration_comments_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "inspiration_comments_image_id_fkey"
      columns: ["couple_id","image_id"]
isOneToOne: false
      referencedRelation: "inspiration_images"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "inspiration_comments_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"inspiration_images": {
                  Row: {
                    "caption": string | null,"category": string,"couple_id": string,"created_at": string,"created_by": string | null,"favorite": boolean,"folder": string | null,"id": string,"link": string | null,"notes": string | null,"photo_path": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "caption"?: string | null,"category"?: string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"favorite"?: boolean,"folder"?: string | null,"id"?: string,"link"?: string | null,"notes"?: string | null,"photo_path": string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "caption"?: string | null,"category"?: string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"favorite"?: boolean,"folder"?: string | null,"id"?: string,"link"?: string | null,"notes"?: string | null,"photo_path"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "inspiration_images_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "inspiration_images_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "inspiration_images_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"installments": {
                  Row: {
                    "amount": number,"contract_id": string,"couple_id": string,"created_at": string,"created_by": string | null,"due_date": string,"id": string,"number": number,"paid_at": string | null,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"contract_id": string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"due_date": string,"id"?: string,"number": number,"paid_at"?: string | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "amount"?: number,"contract_id"?: string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"due_date"?: string,"id"?: string,"number"?: number,"paid_at"?: string | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "installments_contract_id_fkey"
      columns: ["couple_id","contract_id"]
isOneToOne: false
      referencedRelation: "vendor_contracts"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "installments_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "installments_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "installments_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"memories": {
                  Row: {
                    "body": string | null,"couple_id": string,"created_at": string,"created_by": string | null,"date": string,"id": string,"kind": string,"photo_paths": (string)[],"title": string,"updated_at": string,"updated_by": string | null,"visibility": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"date"?: string,"id"?: string,"kind"?: string,"photo_paths"?: (string)[],"title": string,"updated_at"?: string,"updated_by"?: string | null,"visibility"?: string
                  }
                  Update: {
                    "body"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"date"?: string,"id"?: string,"kind"?: string,"photo_paths"?: (string)[],"title"?: string,"updated_at"?: string,"updated_by"?: string | null,"visibility"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "memories_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "memories_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "memories_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"notifications": {
                  Row: {
                    "body": string | null,"couple_id": string,"created_at": string,"due_on": string | null,"id": string,"key": string,"kind": string,"link": string | null,"read_by": (string)[],"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string | null,"couple_id": string,"created_at"?: string,"due_on"?: string | null,"id"?: string,"key": string,"kind": string,"link"?: string | null,"read_by"?: (string)[],"title": string
                  }
                  Update: {
                    "body"?: string | null,"couple_id"?: string,"created_at"?: string,"due_on"?: string | null,"id"?: string,"key"?: string,"kind"?: string,"link"?: string | null,"read_by"?: (string)[],"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notifications_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    }
                  ]
                },"planned_expenses": {
                  Row: {
                    "category_id": string | null,"contract_id": string | null,"contracted_amount": number | null,"couple_id": string,"created_at": string,"created_by": string | null,"description": string,"estimated_amount": number | null,"expected_on": string | null,"id": string,"negotiated_amount": number | null,"notes": string | null,"project": string,"quoted_amount": number | null,"stage": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id"?: string | null,"contract_id"?: string | null,"contracted_amount"?: number | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"description": string,"estimated_amount"?: number | null,"expected_on"?: string | null,"id"?: string,"negotiated_amount"?: number | null,"notes"?: string | null,"project"?: string,"quoted_amount"?: number | null,"stage"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "category_id"?: string | null,"contract_id"?: string | null,"contracted_amount"?: number | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string,"estimated_amount"?: number | null,"expected_on"?: string | null,"id"?: string,"negotiated_amount"?: number | null,"notes"?: string | null,"project"?: string,"quoted_amount"?: number | null,"stage"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "planned_expenses_category_id_fkey"
      columns: ["couple_id","category_id"]
isOneToOne: false
      referencedRelation: "budget_categories"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "planned_expenses_contract_id_fkey"
      columns: ["couple_id","contract_id"]
isOneToOne: false
      referencedRelation: "vendor_contracts"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "planned_expenses_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "planned_expenses_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "planned_expenses_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"savings_contributions": {
                  Row: {
                    "amount": number,"couple_id": string,"created_at": string,"created_by": string | null,"date": string,"goal_id": string | null,"id": string,"member_id": string | null,"reason": string | null,"transaction_id": string | null,"type": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"date"?: string,"goal_id"?: string | null,"id"?: string,"member_id"?: string | null,"reason"?: string | null,"transaction_id"?: string | null,"type"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "amount"?: number,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"date"?: string,"goal_id"?: string | null,"id"?: string,"member_id"?: string | null,"reason"?: string | null,"transaction_id"?: string | null,"type"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "savings_contributions_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "savings_contributions_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "savings_contributions_goal_id_fkey"
      columns: ["couple_id","goal_id"]
isOneToOne: false
      referencedRelation: "financial_goals"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "savings_contributions_member_id_fkey"
      columns: ["member_id"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "savings_contributions_transaction_id_fkey"
      columns: ["couple_id","transaction_id"]
isOneToOne: false
      referencedRelation: "financial_transactions"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "savings_contributions_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"share_links": {
                  Row: {
                    "couple_id": string,"created_at": string,"created_by": string | null,"expires_at": string,"id": string,"include_contacts": boolean,"token": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"expires_at"?: string,"id"?: string,"include_contacts"?: boolean,"token"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"expires_at"?: string,"id"?: string,"include_contacts"?: boolean,"token"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "share_links_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "share_links_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "share_links_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"tasks": {
                  Row: {
                    "assignee_id": string | null,"category_id": string | null,"completed_at": string | null,"couple_id": string,"created_at": string,"created_by": string | null,"due_date": string | null,"id": string,"notes": string | null,"parent_id": string | null,"priority": string,"project": string,"start_date": string | null,"status": string,"suggestion_key": string | null,"title": string,"updated_at": string,"updated_by": string | null,"vendor_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "assignee_id"?: string | null,"category_id"?: string | null,"completed_at"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"due_date"?: string | null,"id"?: string,"notes"?: string | null,"parent_id"?: string | null,"priority"?: string,"project"?: string,"start_date"?: string | null,"status"?: string,"suggestion_key"?: string | null,"title": string,"updated_at"?: string,"updated_by"?: string | null,"vendor_id"?: string | null
                  }
                  Update: {
                    "assignee_id"?: string | null,"category_id"?: string | null,"completed_at"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"due_date"?: string | null,"id"?: string,"notes"?: string | null,"parent_id"?: string | null,"priority"?: string,"project"?: string,"start_date"?: string | null,"status"?: string,"suggestion_key"?: string | null,"title"?: string,"updated_at"?: string,"updated_by"?: string | null,"vendor_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "tasks_assignee_id_fkey"
      columns: ["assignee_id"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_category_id_fkey"
      columns: ["couple_id","category_id"]
isOneToOne: false
      referencedRelation: "budget_categories"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "tasks_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_parent_id_fkey"
      columns: ["couple_id","parent_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "tasks_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tasks_vendor_id_fkey"
      columns: ["couple_id","vendor_id"]
isOneToOne: false
      referencedRelation: "vendors"
      referencedColumns: ["couple_id","id"]
    }
                  ]
                },"users": {
                  Row: {
                    "avatar_path": string | null,"created_at": string,"email": string,"id": string,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_path"?: string | null,"created_at"?: string,"email": string,"id": string,"name"?: string
                  }
                  Update: {
                    "avatar_path"?: string | null,"created_at"?: string,"email"?: string,"id"?: string,"name"?: string
                  }
                  Relationships: [
                    
                  ]
                },"vendor_contracts": {
                  Row: {
                    "category_id": string | null,"contact": string | null,"contracted_amount": number | null,"couple_id": string,"created_at": string,"created_by": string | null,"id": string,"initial_quote": number | null,"negotiated_amount": number | null,"notes": string | null,"project": string,"service": string | null,"signed_on": string | null,"status": string,"updated_at": string,"updated_by": string | null,"vendor_id": string | null,"vendor_name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id"?: string | null,"contact"?: string | null,"contracted_amount"?: number | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"initial_quote"?: number | null,"negotiated_amount"?: number | null,"notes"?: string | null,"project"?: string,"service"?: string | null,"signed_on"?: string | null,"status"?: string,"updated_at"?: string,"updated_by"?: string | null,"vendor_id"?: string | null,"vendor_name": string
                  }
                  Update: {
                    "category_id"?: string | null,"contact"?: string | null,"contracted_amount"?: number | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"initial_quote"?: number | null,"negotiated_amount"?: number | null,"notes"?: string | null,"project"?: string,"service"?: string | null,"signed_on"?: string | null,"status"?: string,"updated_at"?: string,"updated_by"?: string | null,"vendor_id"?: string | null,"vendor_name"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "vendor_contracts_category_id_fkey"
      columns: ["couple_id","category_id"]
isOneToOne: false
      referencedRelation: "budget_categories"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "vendor_contracts_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vendor_contracts_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vendor_contracts_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vendor_contracts_vendor_id_fkey"
      columns: ["couple_id","vendor_id"]
isOneToOne: false
      referencedRelation: "vendors"
      referencedColumns: ["couple_id","id"]
    }
                  ]
                },"vendor_quotes": {
                  Row: {
                    "amount": number,"couple_id": string,"created_at": string,"created_by": string | null,"description": string,"id": string,"included": string | null,"notes": string | null,"quoted_on": string | null,"updated_at": string,"updated_by": string | null,"valid_until": string | null,"vendor_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"description": string,"id"?: string,"included"?: string | null,"notes"?: string | null,"quoted_on"?: string | null,"updated_at"?: string,"updated_by"?: string | null,"valid_until"?: string | null,"vendor_id": string
                  }
                  Update: {
                    "amount"?: number,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string,"id"?: string,"included"?: string | null,"notes"?: string | null,"quoted_on"?: string | null,"updated_at"?: string,"updated_by"?: string | null,"valid_until"?: string | null,"vendor_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "vendor_quotes_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vendor_quotes_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vendor_quotes_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vendor_quotes_vendor_id_fkey"
      columns: ["couple_id","vendor_id"]
isOneToOne: false
      referencedRelation: "vendors"
      referencedColumns: ["couple_id","id"]
    }
                  ]
                },"vendor_visits": {
                  Row: {
                    "address": string | null,"couple_id": string,"created_at": string,"created_by": string | null,"done": boolean,"id": string,"impressions": string | null,"next_steps": string | null,"participants": string | null,"photo_paths": (string)[],"questions": string | null,"quoted_amount": number | null,"updated_at": string,"updated_by": string | null,"vendor_id": string,"visit_date": string,"visit_time": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"done"?: boolean,"id"?: string,"impressions"?: string | null,"next_steps"?: string | null,"participants"?: string | null,"photo_paths"?: (string)[],"questions"?: string | null,"quoted_amount"?: number | null,"updated_at"?: string,"updated_by"?: string | null,"vendor_id": string,"visit_date": string,"visit_time"?: string | null
                  }
                  Update: {
                    "address"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"done"?: boolean,"id"?: string,"impressions"?: string | null,"next_steps"?: string | null,"participants"?: string | null,"photo_paths"?: (string)[],"questions"?: string | null,"quoted_amount"?: number | null,"updated_at"?: string,"updated_by"?: string | null,"vendor_id"?: string,"visit_date"?: string,"visit_time"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "vendor_visits_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vendor_visits_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vendor_visits_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vendor_visits_vendor_id_fkey"
      columns: ["couple_id","vendor_id"]
isOneToOne: false
      referencedRelation: "vendors"
      referencedColumns: ["couple_id","id"]
    }
                  ]
                },"vendors": {
                  Row: {
                    "address": string | null,"capacity": number | null,"category_id": string | null,"city": string | null,"consulted_at": string | null,"couple_id": string,"created_at": string,"created_by": string | null,"differentials": string | null,"email": string | null,"external_id": string | null,"favorite": boolean,"id": string,"instagram": string | null,"is_venue": boolean,"lat": number | null,"lng": number | null,"name": string,"notes": string | null,"phone": string | null,"photo_path": string | null,"photo_url": string | null,"published_price": number | null,"rating": number | null,"rating_count": number | null,"services": string | null,"source": string | null,"source_url": string | null,"status": string,"updated_at": string,"updated_by": string | null,"verified": boolean,"verified_notes": string | null,"website": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"capacity"?: number | null,"category_id"?: string | null,"city"?: string | null,"consulted_at"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"differentials"?: string | null,"email"?: string | null,"external_id"?: string | null,"favorite"?: boolean,"id"?: string,"instagram"?: string | null,"is_venue"?: boolean,"lat"?: number | null,"lng"?: number | null,"name": string,"notes"?: string | null,"phone"?: string | null,"photo_path"?: string | null,"photo_url"?: string | null,"published_price"?: number | null,"rating"?: number | null,"rating_count"?: number | null,"services"?: string | null,"source"?: string | null,"source_url"?: string | null,"status"?: string,"updated_at"?: string,"updated_by"?: string | null,"verified"?: boolean,"verified_notes"?: string | null,"website"?: string | null
                  }
                  Update: {
                    "address"?: string | null,"capacity"?: number | null,"category_id"?: string | null,"city"?: string | null,"consulted_at"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"differentials"?: string | null,"email"?: string | null,"external_id"?: string | null,"favorite"?: boolean,"id"?: string,"instagram"?: string | null,"is_venue"?: boolean,"lat"?: number | null,"lng"?: number | null,"name"?: string,"notes"?: string | null,"phone"?: string | null,"photo_path"?: string | null,"photo_url"?: string | null,"published_price"?: number | null,"rating"?: number | null,"rating_count"?: number | null,"services"?: string | null,"source"?: string | null,"source_url"?: string | null,"status"?: string,"updated_at"?: string,"updated_by"?: string | null,"verified"?: boolean,"verified_notes"?: string | null,"website"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "vendors_category_id_fkey"
      columns: ["couple_id","category_id"]
isOneToOne: false
      referencedRelation: "budget_categories"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "vendors_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vendors_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vendors_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"wedding_parties": {
                  Row: {
                    "confirmation": string,"couple_id": string,"created_at": string,"created_by": string | null,"email": string | null,"gift": string | null,"gift_delivered": boolean,"id": string,"invite_status": string,"name": string,"notes": string | null,"pair_id": string | null,"phone": string | null,"photo_path": string | null,"relation": string | null,"role": string,"special_role": string | null,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "confirmation"?: string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"email"?: string | null,"gift"?: string | null,"gift_delivered"?: boolean,"id"?: string,"invite_status"?: string,"name": string,"notes"?: string | null,"pair_id"?: string | null,"phone"?: string | null,"photo_path"?: string | null,"relation"?: string | null,"role"?: string,"special_role"?: string | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "confirmation"?: string,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"email"?: string | null,"gift"?: string | null,"gift_delivered"?: boolean,"id"?: string,"invite_status"?: string,"name"?: string,"notes"?: string | null,"pair_id"?: string | null,"phone"?: string | null,"photo_path"?: string | null,"relation"?: string | null,"role"?: string,"special_role"?: string | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "wedding_parties_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_parties_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_parties_pair_id_fkey"
      columns: ["couple_id","pair_id"]
isOneToOne: false
      referencedRelation: "wedding_parties"
      referencedColumns: ["couple_id","id"]
    },{
      foreignKeyName: "wedding_parties_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"wedding_profiles": {
                  Row: {
                    "address": string | null,"ceremony_type": string | null,"city": string | null,"couple_id": string,"created_at": string,"created_by": string | null,"estimated_guests": number | null,"id": string,"lat": number | null,"lng": number | null,"notes": string | null,"palette": (string)[],"rain_plan": string | null,"reference_paths": (string)[],"style": string | null,"updated_at": string,"updated_by": string | null,"venue": string | null,"wedding_date": string | null,"wedding_month": number | null,"wedding_period": number | null,"wedding_time": string | null,"wedding_year": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"ceremony_type"?: string | null,"city"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"estimated_guests"?: number | null,"id"?: string,"lat"?: number | null,"lng"?: number | null,"notes"?: string | null,"palette"?: (string)[],"rain_plan"?: string | null,"reference_paths"?: (string)[],"style"?: string | null,"updated_at"?: string,"updated_by"?: string | null,"venue"?: string | null,"wedding_date"?: string | null,"wedding_month"?: number | null,"wedding_period"?: number | null,"wedding_time"?: string | null,"wedding_year"?: number | null
                  }
                  Update: {
                    "address"?: string | null,"ceremony_type"?: string | null,"city"?: string | null,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"estimated_guests"?: number | null,"id"?: string,"lat"?: number | null,"lng"?: number | null,"notes"?: string | null,"palette"?: (string)[],"rain_plan"?: string | null,"reference_paths"?: (string)[],"style"?: string | null,"updated_at"?: string,"updated_by"?: string | null,"venue"?: string | null,"wedding_date"?: string | null,"wedding_month"?: number | null,"wedding_period"?: number | null,"wedding_time"?: string | null,"wedding_year"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "wedding_profiles_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: true
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_profiles_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_profiles_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    }
                  ]
                },"wedding_schedule": {
                  Row: {
                    "activity": string,"after_midnight": boolean,"couple_id": string,"created_at": string,"created_by": string | null,"emergency_contact": string | null,"end_time": string | null,"id": string,"location": string | null,"notes": string | null,"responsible": string | null,"start_time": string,"updated_at": string,"updated_by": string | null,"vendor_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "activity": string,"after_midnight"?: boolean,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"emergency_contact"?: string | null,"end_time"?: string | null,"id"?: string,"location"?: string | null,"notes"?: string | null,"responsible"?: string | null,"start_time": string,"updated_at"?: string,"updated_by"?: string | null,"vendor_id"?: string | null
                  }
                  Update: {
                    "activity"?: string,"after_midnight"?: boolean,"couple_id"?: string,"created_at"?: string,"created_by"?: string | null,"emergency_contact"?: string | null,"end_time"?: string | null,"id"?: string,"location"?: string | null,"notes"?: string | null,"responsible"?: string | null,"start_time"?: string,"updated_at"?: string,"updated_by"?: string | null,"vendor_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "wedding_schedule_couple_id_fkey"
      columns: ["couple_id"]
isOneToOne: false
      referencedRelation: "couples"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_schedule_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_schedule_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "users"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "wedding_schedule_vendor_id_fkey"
      columns: ["couple_id","vendor_id"]
isOneToOne: false
      referencedRelation: "vendors"
      referencedColumns: ["couple_id","id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "accept_invite":
{ Args: { "p_discard_mine"?: boolean,"p_token": string }; Returns: string
                           },
"cancel_gift":
{ Args: { "p_reservation": string }; Returns: boolean
                           },
"create_couple":
{ Args: { "p_name"?: string }; Returns: string
                           },
"create_invite":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"generate_installments":
{ Args: { "p_contract": string,"p_count": number,"p_down": number,"p_down_date": string,"p_first_due": string }; Returns: undefined
                           },
"invite_info":
{ Args: { "p_token": string }; Returns: {
              "couple_name": string,"invited_by": string
            }[]
                           },
"mark_notifications":
{ Args: { "p_ids": (string)[],"p_read"?: boolean }; Returns: undefined
                           },
"my_sessions":
{ Args: Record<PropertyKey, never>; Returns: {
              "created_at": string,"current": boolean,"id": string,"ip": string,"last_seen": string,"user_agent": string
            }[]
                           },
"refresh_all_notifications":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"refresh_my_notifications":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"reserve_gift":
{ Args: { "p_gift": string,"p_message"?: string,"p_name": string,"p_quantity"?: number,"p_token": string }; Returns: Json
                           },
"revoke_session":
{ Args: { "p_id": string }; Returns: undefined
                           },
"shared_gift_list":
{ Args: { "p_token": string }; Returns: Json
                           },
"shared_schedule":
{ Args: { "p_token": string }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            
          }
        }
} as const
