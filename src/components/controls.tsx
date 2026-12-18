import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'

export type ActionVariant = 'primary' | 'secondary' | 'compact' | 'text'
const actionClass: Record<ActionVariant,string> = {
 primary:'primary',secondary:'secondary',compact:'small-btn',text:'text-link',
}
const classes=(base:string,extra?:string)=>extra?base+' '+extra:base

type ButtonProps=ComponentPropsWithoutRef<'button'>&{variant:ActionVariant}
export function Button({variant,className,type='button',...props}:ButtonProps){
 return <button {...props} type={type} className={classes(actionClass[variant],className)} data-ui="button" data-variant={variant}/>
}
type ActionLinkProps=LinkProps&{variant:ActionVariant}
export function ActionLink({variant,className,...props}:ActionLinkProps){
 return <Link {...props} className={classes(actionClass[variant],className)} data-ui="action-link" data-variant={variant}/>
}
type IconButtonProps=Omit<ComponentPropsWithoutRef<'button'>,'aria-label'>&{label:string}
export function IconButton({label,className,type='button',...props}:IconButtonProps){
 return <button {...props} type={type} aria-label={label} className={classes('icon-btn',className)} data-ui="icon-button"/>
}
type IconLinkProps=Omit<LinkProps,'aria-label'>&{label:string}
export function IconLink({label,className,...props}:IconLinkProps){
 return <Link {...props} aria-label={label} className={classes('icon-btn',className)} data-ui="icon-link"/>
}
type ChipProps=Omit<ComponentPropsWithoutRef<'button'>,'aria-pressed'>&{pressed:boolean}
export function ToggleChip({pressed,className,type='button',...props}:ChipProps){
 return <button {...props} type={type} aria-pressed={pressed} className={classes('chip',className)} data-ui="toggle-chip"/>
}
export function Field({label,children}:{label:string;children:ReactNode}){
 return <label className="field" data-ui="field">{label}{children}</label>
}
