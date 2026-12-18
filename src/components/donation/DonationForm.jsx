// src/components/donation/DonationForm.jsx
import { User, Mail, XCircle } from 'lucide-react'
import { Controller } from 'react-hook-form'
import { PhoneInput } from 'react-international-phone'
import 'react-international-phone/style.css'

function Field({ label, error, icon: Icon, children, required }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className="relative">
        {Icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
            <Icon className="w-4 h-4 text-gray-400" />
          </div>
        )}
        {children}
      </div>
      {error && (
        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
          <XCircle className="w-3 h-3" /> {error}
        </p>
      )}
    </div>
  )
}

const inputClass = (hasIcon, hasError) =>
  `w-full py-3 pr-4 rounded-xl border text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-green-500/20 ${
    hasIcon ? 'pl-10' : 'pl-4'
  } ${
    hasError
      ? 'border-red-300 bg-red-50 focus:border-red-400'
      : 'border-gray-200 bg-white focus:border-green-500'
  }`

export function DonationForm({ register, control, errors, countryCode, onCountryChange }) {
  return (
    <div className="space-y-4">
      <Field label="Nom complet" error={errors.donorName?.message} icon={User} required>
        <input
          {...register('donorName')}
          type="text"
          placeholder="Votre nom et prénom"
          className={inputClass(true, !!errors.donorName)}
        />
      </Field>

      <Field label="Adresse email" error={errors.donorEmail?.message} icon={Mail} required>
        <input
          {...register('donorEmail')}
          type="email"
          placeholder="votre@email.com"
          className={inputClass(true, !!errors.donorEmail)}
        />
      </Field>

      <Field
        label="Téléphone (facultatif)"
        error={errors.phone?.message}
      >
        <Controller
          name="phone"
          control={control}
          render={({ field }) => (
            <PhoneInput
              key={countryCode}
              defaultCountry="gn"
              value={field.value || ""}
              onChange={(phone, meta) => {
                field.onChange(phone)
                onCountryChange(meta.country.iso2.toUpperCase())
              }}
              inputProps={{ autoComplete: "tel" }}
              inputClassName={inputClass(false, !!errors.phone)}
              className={`phone-input-wrapper ${errors.phone ? "phone-input-error" : ""}`}
              placeholder="Numéro (facultatif)"
            />
          )}
        />
        <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
          Choisissez votre pays dans le sélecteur. Le numéro reste facultatif et
          sert uniquement si C.E.G doit vous recontacter.
        </p>
      </Field>
    </div>
  )
}
