import { useEffect, useRef } from 'react'
import { Icon } from './Icon'

export function InfoDialog({ title,body,onClose }: {title:string;body:string;onClose:()=>void}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    dialog.current?.showModal()
    const current = dialog.current
    return () => current?.close()
  }, [])
  return <dialog ref={dialog} className="info-dialog" onCancel={onClose}
    onClick={e=>{if(e.target === dialog.current) onClose()}} aria-labelledby="dialog-title">
    <div className="dialog-header"><span className="dialog-icon"><Icon name="book" size={20}/></span>
      <button onClick={onClose} className="icon-control" aria-label="닫기"><Icon name="close"/></button></div>
    <h2 id="dialog-title">{title}</h2><div className="dialog-body">{body.split('\n\n').map((p,i)=><p key={i}>{p}</p>)}</div>
    <button className="control export-button" onClick={onClose}>확인</button>
  </dialog>
}
