import { useRouter } from '../../lib/router'
import { useT } from '../../lib/i18n'
import { useApp, useNow } from '../../state/AppState'
import { STATIONS, demoRoutes, station } from '../../domain/catalog'
import { DAY, dateFromInputValue, dateInputValue, relativeDay, startOfDay } from '../../domain/time'
import {
  Button,
  Card,
  ChoiceRow,
  Field,
  Col,
  FlowPage,
  StepAction,
  StepGrid,
  StepHead,
  Select,
  TextInput,
  cx,
} from '../../components/ui'
import { ArrowRight, Repeat, Search as SearchIcon } from '../../components/icons'
import { FindProgress } from './shared'

/**
 * Step 1 — where and when.
 *
 * Pre-filled with a route that has demo inventory, so the first tap produces
 * results rather than an empty list. Every field is still editable; the default
 * is a courtesy, not a rail.
 */
export function Search() {
  const t = useT()
  const { state, dispatch } = useApp()
  const { navigate } = useRouter()
  const q = state.find.query

  const today = startOfDay(useNow(60_000))
  const dayChips = [today, today + DAY, today + 2 * DAY]
  const sameRoute = q.fromCode === q.toCode

  return (
    <FlowPage>
      <StepHead
        progress={<FindProgress current={0} />}
        eyebrow={t('Find a seat')}
        title={t('Where are you going?')}
        lead={t('We’ll show seats other passengers released, alongside what’s still on sale.')}
      />

      {/* Seven and five. The search is the question and carries the button; the
          routes that actually have trains are the shortcut past it, so they sit
          beside the form as a visible alternative rather than as a footnote
          under it. */}
      <StepGrid>
        <Col span={7}>
          <Card padding="md" className="flex flex-col gap-3.5">
        <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-[1fr_auto_1fr] sm:gap-4">
          <Field label={t('From')} htmlFor="from">
            <Select
              id="from"
              value={q.fromCode}
              onChange={(e) => dispatch({ type: 'FIND_SET_QUERY', query: { fromCode: e.target.value } })}
            >
              {STATIONS.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.name} · {s.code}
                </option>
              ))}
            </Select>
          </Field>

          <button
            type="button"
            aria-label={t('Swap origin and destination')}
            onClick={() =>
              dispatch({
                type: 'FIND_SET_QUERY',
                query: { fromCode: q.toCode, toCode: q.fromCode },
              })
            }
            className="mb-0.5 hidden h-14 w-12 items-center justify-center rounded-md border border-line-2 bg-surface text-ink-3 transition-colors hover:border-ink-4 hover:text-ink sm:flex"
          >
            <Repeat size={19} />
          </button>

          <Field
            label={t('To')}
            htmlFor="to"
            error={sameRoute ? 'Choose two different stations' : undefined}
          >
            <Select
              id="to"
              invalid={sameRoute}
              value={q.toCode}
              onChange={(e) => dispatch({ type: 'FIND_SET_QUERY', query: { toCode: e.target.value } })}
            >
              {STATIONS.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.name} · {s.code}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        {/* Chips and the picker share a row: the next three days cover almost
            every search, and a full-width date input stacked under them spent
            more height than the case it serves. */}
        <Field label={t('Date of travel')} htmlFor="date">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-2">
              {dayChips.map((d) => {
                const active = startOfDay(q.date) === d
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => dispatch({ type: 'FIND_SET_QUERY', query: { date: d } })}
                    className={cx(
                      'h-11 rounded-md border px-4 text-[14.5px] font-semibold transition-colors',
                      active
                        ? 'border-brand bg-brand-soft text-brand-deep'
                        : 'border-line-2 bg-surface text-ink-2 hover:border-ink-4 hover:text-ink',
                    )}
                  >
                    {relativeDay(d)}
                  </button>
                )
              })}
            </div>
            <TextInput
              id="date"
              type="date"
              className="hidden w-auto min-w-[9.5rem] flex-1 sm:block"
              value={dateInputValue(q.date)}
              min={dateInputValue(today)}
              onChange={(e) =>
                dispatch({
                  type: 'FIND_SET_QUERY',
                  query: { date: dateFromInputValue(e.target.value) },
                })
              }
            />
          </div>
        </Field>

        <ChoiceRow
          label={t('Passengers')}
          value={String(q.passengers)}
          onChange={(v) => dispatch({ type: 'FIND_SET_QUERY', query: { passengers: Number(v) } })}
          options={[
            { value: '1', label: '1' },
            { value: '2', label: '2' },
            { value: '3', label: '3' },
            { value: '4', label: '4' },
          ]}
        />
          </Card>

          <StepAction>
            <Button size="lg" full disabled={sameRoute} onClick={() => navigate('/find/results')}>
              <SearchIcon size={19} />
              {t('Find a seat')}
              <ArrowRight size={19} />
            </Button>
          </StepAction>
        </Col>

        <Col span={5}>
          <RouteSuggestions
            onPick={(from, to) =>
              dispatch({ type: 'FIND_SET_QUERY', query: { fromCode: from, toCode: to } })
            }
            active={`${q.fromCode}-${q.toCode}`}
          />
        </Col>
      </StepGrid>
    </FlowPage>
  )
}

/**
 * The routes this prototype actually has trains for.
 *
 * Shown up front rather than after a failed search, because discovering the
 * limits of a demo by hitting a wall is a poor first impression.
 */
function RouteSuggestions({
  onPick,
  active,
}: {
  onPick: (from: string, to: string) => void
  active: string
}) {
  const t = useT()
  const routes = demoRoutes()
  // Not in a Card: this is a hint under a field, and boxing it gave it the same
  // visual weight as the search itself while costing 40px of height.
  return (
    <Card padding="md" tone="quiet" className="hidden flex-col gap-3 sm:flex">
      <span className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-ink-3">
        {t('Routes with trains')}
      </span>
      <div className="flex flex-wrap gap-2">
        {routes.map((r) => {
          const key = `${r.fromCode}-${r.toCode}`
          return (
            <button
              key={key}
              type="button"
              onClick={() => onPick(r.fromCode, r.toCode)}
              className={cx(
                'rounded-full border px-3.5 py-2 text-[13.5px] font-semibold transition-colors',
                active === key
                  ? 'border-brand bg-brand-soft text-brand-deep'
                  : 'border-line bg-surface text-ink-2 hover:border-ink-4 hover:text-ink',
              )}
            >
              {t(station(r.fromCode).city)} → {t(station(r.toCode).city)}
            </button>
          )
        })}
      </div>
    </Card>
  )
}
