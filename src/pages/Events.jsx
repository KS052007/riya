import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import PageTransition from '../components/PageTransition'
import { eventsData } from '../lib/events'
import eventSpecificData from '../lib/eventSpecificData.json'
import {
  FaCalendarAlt,
  FaTrophy,
  FaLightbulb,
  FaInfoCircle,
  FaTools,
  FaBookOpen,
  FaPaperPlane,
  FaLock,
} from 'react-icons/fa'
import IdeathonSubmissionModal from '../components/IdeathonSubmissionModal'
import DeadlineMeter from '../components/DeadlineMeter'
import ResultsSection from '../components/ResultsSection'
import './Events.css'

// One icon per section label. The label already carries the meaning, so the
// icon only has to be recognisable — it is not doing the explaining.
const TAG_ICONS = {
  INFO: FaInfoCircle,
  PRESENTATION: FaCalendarAlt,
  PRIZE: FaTrophy,
  CHALLENGES: FaLightbulb,
  TOOLS: FaTools,
}

const getExternalLink = (url) => {
  if (!url) return '#'
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  return `https://${url}`
}

const getEventStatus = (event) => {
  if (event.endDate && new Date(event.endDate).getTime() < Date.now()) return 'Completed'
  return event.status || 'Upcoming'
}

function formatDate(value) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatDateTime(value) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleString(undefined, {
    day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
  })
}

export default function Events() {
  const [events, setEvents] = useState(eventsData)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [activeView, setActiveView] = useState('details') // 'details' | 'problems' | 'results'
  const [isSubmissionModalOpen, setIsSubmissionModalOpen] = useState(false)

  useEffect(() => {
    let active = true
    fetch('/api/public/content?type=siteEvent')
      .then(response => (response.ok ? response.json() : null))
      .then(result => {
        if (!active || !result?.managed) return
        setEvents((result.documents || []).map(event => ({
          ...event,
          id: event.id || event.slug?.current || event._id,
          image: typeof event.image === 'string' ? event.image : '',
          details: Array.isArray(event.details) ? event.details : [],
        })))
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  const problemStatements = selectedEvent?.problemStatements || eventSpecificData[selectedEvent?.id] || []
  const status = selectedEvent ? getEventStatus(selectedEvent) : null
  const isOpen = Boolean(selectedEvent?.endDate && new Date() < new Date(selectedEvent.endDate))
  const hasProblems = problemStatements.length > 0

  return (
    <PageTransition className="page events-page">
      <div className="events-container">
        <AnimatePresence mode="wait">
          {!selectedEvent ? (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="events-grid"
            >
              <header className="events-head">
                <p className="events-eyebrow">Binary Minds</p>
                <h1 className="events-title">
                  Events
                </h1>
                <p className="events-sub">
                  Hackathons, ideathons and build nights run by the community. Pick one to read its
                  brief, rules and deadlines.
                </p>
              </header>

              <div className="events-cards">
                {events.map((event) => {
                  const cardStatus = getEventStatus(event)
                  return (
                    <motion.article
                      layoutId={`card-container-${event.id}`}
                      key={event.id}
                      className="event-card-preview"
                      onClick={() => { setSelectedEvent(event); setActiveView('details') }}
                      whileHover={{ y: -6 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                    >
                      <motion.div layoutId={`card-image-${event.id}`} className="event-img-frame">
                        {event.image
                          ? <img src={event.image} alt="" className="event-img" loading="lazy" />
                          : <span className="event-img-blank" aria-hidden="true" />}
                        <span className={`event-status is-${cardStatus.toLowerCase()}`}>{cardStatus}</span>
                      </motion.div>

                      <div className="event-header-info">
                        <span className="event-type">{event.type}</span>
                      </div>

                      <motion.h2 layoutId={`card-title-${event.id}`} className="event-preview-title">
                        {event.title}
                      </motion.h2>

                      <span className="event-card-cue">Read the brief &rarr;</span>
                    </motion.article>
                  )
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="detail"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="ev"
            >
              <button
                type="button"
                className="back-btn"
                onClick={() => {
                  if (activeView !== 'details') setActiveView('details')
                  else setSelectedEvent(null)
                }}
              >
                &larr; {activeView !== 'details' ? 'Back to details' : 'All events'}
              </button>

              {/* The event's own poster leads, at a size worth looking at. */}
              <header className="ev-hero">
                <motion.div layoutId={`card-image-${selectedEvent.id}`} className="ev-hero-media">
                  {selectedEvent.image
                    ? <img src={selectedEvent.image} alt="" />
                    : <span className="event-img-blank" aria-hidden="true" />}
                </motion.div>

                <div className="ev-hero-text">
                  <p className="ev-kicker">
                    <span className={`event-status is-${status.toLowerCase()}`}>{status}</span>
                    <span className="ev-kicker-type">{selectedEvent.type}</span>
                  </p>

                  <motion.h1 layoutId={`card-title-${selectedEvent.id}`} className="ev-title">
                    {selectedEvent.title}
                  </motion.h1>

                  {(selectedEvent.startDate || selectedEvent.endDate) && (
                    <p className="ev-when">
                      {[formatDate(selectedEvent.startDate), formatDate(selectedEvent.endDate)]
                        .filter(Boolean)
                        .join(' — ')}
                    </p>
                  )}

                  <div className="ev-actions">
                    {selectedEvent.id === 'ideathon' ? (
                      <button
                        type="button"
                        className="ev-btn ev-btn-primary"
                        onClick={() => setActiveView('results')}
                      >
                        <FaTrophy size={13} /> View results
                      </button>
                    ) : isOpen ? (
                      <a
                        className="ev-btn ev-btn-primary"
                        href={getExternalLink(selectedEvent.registrationLink)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Register now
                      </a>
                    ) : (
                      <span className="ev-closed">{selectedEvent.footerText}</span>
                    )}

                    {selectedEvent.ruleBookLink && (
                      <a
                        className="ev-btn ev-btn-ghost"
                        href={getExternalLink(selectedEvent.ruleBookLink)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <FaBookOpen size={13} /> Rule book
                      </a>
                    )}
                  </div>
                </div>
              </header>

              <AnimatePresence mode="wait">
                {activeView === 'results' ? (
                  <motion.div
                    key="results-view"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ResultsSection eventId={selectedEvent.id} />
                  </motion.div>
                ) : activeView === 'problems' ? (
                  <motion.div
                    key="problems-view"
                    className="ev-problems"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.3 }}
                  >
                    <h2 className="problems-title">Problem statements</h2>
                    {problemStatements.map((point, index) => {
                      const splitIndex = point.text.indexOf(':')
                      const hasBoldPrefix = splitIndex !== -1
                      return (
                        <div className="problem-statement-card" key={index}>
                          <p>
                            {hasBoldPrefix ? (
                              <>
                                <strong>{point.text.substring(0, splitIndex + 1)}</strong>
                                {point.text.substring(splitIndex + 1)}
                              </>
                            ) : point.text}
                          </p>
                          {point.url && (
                            <a
                              className="ev-btn ev-btn-ghost ev-btn-sm"
                              href={getExternalLink(point.url.link)}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {point.url.name} &rarr;
                            </a>
                          )}
                        </div>
                      )
                    })}
                  </motion.div>
                ) : (
                  <motion.div
                    key="details-view"
                    className="ev-body"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* Content reads as sections of one document, not as a stack
                        of competing cards. */}
                    <main className="ev-main">
                      {selectedEvent.details.map((detail, index) => {
                        const Icon = TAG_ICONS[detail.tag] || FaInfoCircle
                        const isSubmission = detail.isSubmissionSection || detail.tag === 'PRESENTATION'
                        const showProblems = detail.tag === 'CHALLENGES' && hasProblems

                        return (
                          <motion.section
                            key={index}
                            className="ev-block"
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: 0.05 * index }}
                          >
                            <p className="ev-block-label">
                              <Icon size={12} aria-hidden="true" />
                              {detail.tag}
                            </p>
                            <h2 className="ev-block-title">{detail.sectionTitle}</h2>

                            <ul className="ev-list">
                              {detail.content.map((item, i) => {
                                const splitIndex = item.indexOf(':')
                                const hasBoldPrefix = detail.tag === 'CHALLENGES' && splitIndex !== -1
                                return (
                                  <li key={i}>
                                    {hasBoldPrefix ? (
                                      <>
                                        <strong>{item.substring(0, splitIndex + 1)}</strong>
                                        {item.substring(splitIndex + 1)}
                                      </>
                                    ) : item}
                                  </li>
                                )
                              })}
                            </ul>

                            {(isSubmission || showProblems) && (
                              <div className="ev-block-actions">
                                {isSubmission && (
                                  isOpen ? (
                                    <button
                                      type="button"
                                      className="ev-btn ev-btn-primary ev-btn-sm"
                                      onClick={() => setIsSubmissionModalOpen(true)}
                                    >
                                      <FaPaperPlane size={12} /> Submit idea
                                    </button>
                                  ) : (
                                    <button type="button" className="ev-btn ev-btn-sm is-disabled" disabled>
                                      <FaLock size={12} /> Submissions closed
                                    </button>
                                  )
                                )}
                                {showProblems && (
                                  <button
                                    type="button"
                                    className="ev-btn ev-btn-ghost ev-btn-sm"
                                    onClick={() => setActiveView('problems')}
                                  >
                                    View problem statements &rarr;
                                  </button>
                                )}
                              </div>
                            )}
                          </motion.section>
                        )
                      })}
                    </main>

                    {/* Everything time-critical and linkable, in one rail. */}
                    <aside className="ev-rail" aria-label="Event details">
                      <div className="ev-rail-inner">
                        {selectedEvent.endDate && (
                          <div className="ev-rail-meter">
                            <DeadlineMeter
                              endDate={selectedEvent.endDate}
                              startDate={selectedEvent.startDate}
                            />
                          </div>
                        )}

                        <dl className="ev-facts">
                          <div><dt>Format</dt><dd>{selectedEvent.type || 'Event'}</dd></div>
                          <div><dt>Status</dt><dd>{status}</dd></div>
                          {formatDateTime(selectedEvent.startDate) && (
                            <div><dt>Starts</dt><dd>{formatDateTime(selectedEvent.startDate)}</dd></div>
                          )}
                          {formatDateTime(selectedEvent.endDate) && (
                            <div><dt>Ends</dt><dd>{formatDateTime(selectedEvent.endDate)}</dd></div>
                          )}
                        </dl>

                        {hasProblems && (
                          <button
                            type="button"
                            className="ev-btn ev-btn-ghost ev-rail-btn"
                            onClick={() => setActiveView('problems')}
                          >
                            Problem statements &rarr;
                          </button>
                        )}
                      </div>
                    </aside>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <IdeathonSubmissionModal
        isOpen={isSubmissionModalOpen}
        onClose={() => setIsSubmissionModalOpen(false)}
        isDeadlinePassed={!isOpen}
      />
    </PageTransition>
  )
}
