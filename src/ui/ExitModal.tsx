import { LogOut } from 'lucide-react'
import { Modal } from './Modal'
import { Button } from './Button'
import { useStore } from '../state/store'
import { useNav } from '../nav'
import { firstName } from '../lib/name'

export function ExitModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { profile } = useStore()
  const { go } = useNav()
  if (!profile) return null
  return (
    <Modal open={open} onClose={onClose} labelledBy="exit-title">
      <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/5"><LogOut size={20} className="text-ice" /></div>
      <h2 id="exit-title" className="font-display text-2xl font-semibold text-white">Leave the Futureverse, {firstName(profile.name)}?</h2>
      <p className="mt-3 text-sm leading-relaxed text-mist/75">
        Your progress{profile.certificate ? ' and certificate are' : ' is'} saved on this device. Enter the same name again to continue exactly where you left off.
      </p>
      <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="quiet" onClick={onClose} data-autofocus>Keep playing</Button>
        <Button variant="primary" onClick={() => { onClose(); go({ name: 'goodbye', name2: profile.name }) }}>Exit experience</Button>
      </div>
    </Modal>
  )
}
