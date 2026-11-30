import { useState } from 'react'
import { useT } from '../../lib/i18n'
import { useRouter } from '../../lib/router'
import { useApp } from '../../state/AppState'
import type { Gender, PassengerDetails } from '../../domain/types'
import {
  Alert,
  Button,
  ButtonLink,
  Card,
  ChoiceRow,
  Field,
  FlowBody,
  FlowPage,
  PageTitle,
  StickyActions,
  TextInput,
} from '../../components/ui'
import { ArrowLeft, ArrowRight, Wand } from '../../components/icons'
import { FindProgress, useFindGuard } from './shared'

/**
 * Step 4 — who is travelling.
 *
 * Five fields, no optional ones, no upsells. Errors appear per field on submit
 * rather than while typing, so the form does not scold someone halfway through
 * entering a valid answer.
 */

interface Errors {
  name?: string
  age?: string
  idLast4?: string
  contact?: string
}

export function Passenger() {
  const t = useT()
  const ok = useFindGuard('seat')
  const { state, dispatch } = useApp()
  const { navigate } = useRouter()

  const existing = state.find.passenger
  const [name, setName] = useState(existing?.name ?? '')
  const [age, setAge] = useState(existing ? String(existing.age) : '')
  const [gender, setGender] = useState<Gender>(existing?.gender ?? 'F')
  const [idLast4, setIdLast4] = useState(existing?.idLast4 ?? '')
  const [contact, setContact] = useState(existing?.contact ?? '')
  const [errors, setErrors] = useState<Errors>({})

  /** Everything this screen asks for, in one press. */
  function fillDemo() {
    setName('Priya Nair')
    setAge('31')
    setGender('F')
    setIdLast4('4821')
    setContact('9876543210')
    setErrors({})
  }

  if (!ok) return null

  function validate(): Errors {
    const next: Errors = {}
    if (name.trim().length < 2) next.name = 'Enter the passenger’s full name'
    const ageNum = Number(age)
    if (!age.trim()) next.age = 'Enter an age'
    else if (!Number.isFinite(ageNum) || ageNum < 1 || ageNum > 120)
      next.age = 'Age should be between 1 and 120'
    if (!/^\d{4}$/.test(idLast4)) next.idLast4 = 'Enter the last 4 digits of the ID'
    if (!/^\d{10}$/.test(contact.replace(/\s/g, '')))
      next.contact = 'Enter a 10-digit mobile number'
    return next
  }

  function submit() {
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) {
      // Move focus to the problem rather than making the user hunt for it.
      const first = document.querySelector<HTMLElement>('[aria-invalid="true"]')
      first?.focus()
      return
    }
    const passenger: PassengerDetails = {
      name: name.trim(),
      age: Number(age),
      gender,
      idLast4,
      contact: contact.replace(/\s/g, ''),
    }
    dispatch({ type: 'FIND_SET_PASSENGER', passenger })
    navigate('/find/payment')
  }

  return (
    <FlowPage fit>
      <FindProgress current={3} />

      {/* The demo profile sits on the title row, where someone walking through
          this in two minutes will actually see it. Nobody should have to
          type a name, an age and a mobile number to reach the next screen — and
          a form that can only be got past by typing is a form most people
          reviewing a prototype simply stop at. */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageTitle
          eyebrow="Step 4"
          title={t('Who is travelling?')}
          lead={t('The ticket is issued in this name, so it should match the ID carried on the journey.')}
        />
        <Button variant="secondary" size="sm" onClick={fillDemo}>
          <Wand size={16} />
          {t('Use demo profile')}
        </Button>
      </div>

      <FlowBody>

      <Card padding="lg" className="grid gap-5 lg:grid-cols-2">
        <Field label={t('Full name')} htmlFor="name" error={errors.name}>
          <TextInput
            id="name"
            autoComplete="name"
            placeholder={t('As printed on your ID')}
            value={name}
            invalid={Boolean(errors.name)}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Age" htmlFor="age" error={errors.age}>
            <TextInput
              id="age"
              inputMode="numeric"
              maxLength={3}
              placeholder="34"
              value={age}
              invalid={Boolean(errors.age)}
              onChange={(e) => setAge(e.target.value.replace(/[^\d]/g, '').slice(0, 3))}
              className="tnum"
            />
          </Field>

          <ChoiceRow
            label="Gender"
            value={gender}
            onChange={(v) => setGender(v as Gender)}
            options={[
              { value: 'F', label: 'Female' },
              { value: 'M', label: 'Male' },
              { value: 'X', label: 'Other' },
            ]}
          />
        </div>

        <Field
          label={t('ID number — last 4 digits')}
          htmlFor="idLast4"
          hint={t('Use any four digits. This prototype never asks for a real ID.')}
          error={errors.idLast4}
        >
          <TextInput
            id="idLast4"
            inputMode="numeric"
            maxLength={4}
            placeholder="4417"
            value={idLast4}
            invalid={Boolean(errors.idLast4)}
            onChange={(e) => setIdLast4(e.target.value.replace(/[^\d]/g, '').slice(0, 4))}
            className="tnum tracking-[0.2em]"
          />
        </Field>

        <Field
          label={t('Mobile number')}
          htmlFor="contact"
          hint={t('Where the ticket would be sent. Nothing is sent by this prototype.')}
          error={errors.contact}
        >
          <TextInput
            id="contact"
            inputMode="tel"
            maxLength={10}
            placeholder="9876543210"
            value={contact}
            invalid={Boolean(errors.contact)}
            onChange={(e) => setContact(e.target.value.replace(/[^\d]/g, '').slice(0, 10))}
            className="tnum tracking-[0.1em]"
          />
        </Field>
      </Card>

      <Alert tone="warning" title={t('Never enter real identity details here')}>
        This is a design prototype with no backend. Use invented values — anything you type stays in
        this browser, but there is no reason to give it anything real.
      </Alert>

      </FlowBody>

      <StickyActions>
        <Button size="lg" full onClick={submit}>
          Continue to payment
          <ArrowRight size={19} />
        </Button>
        <ButtonLink to="/find/ticket" variant="ghost" full>
          <ArrowLeft size={16} />
          {t('Back')}
        </ButtonLink>
      </StickyActions>
    </FlowPage>
  )
}
