import { forwardRef } from "react";
import { Link } from "react-router-dom";
import PropTypes from "prop-types";
import { action, focus } from "./ui";
const tones = {
 primary: "border border-us27-brand bg-us27-brand text-white hover:bg-us27-brand/90",
 secondary: "border border-us27-line bg-white text-us27-brand hover:bg-slate-100",
 text: "border border-us27-brand/10 bg-us27-brand/5 text-us27-brand no-underline hover:bg-us27-brand/10 active:bg-us27-brand/15",
};
const quietLink = "text-us27-brand no-underline underline-offset-4 hover:underline focus-visible:underline";
function classes(tone, className) {
 return action + " " + focus + " disabled:cursor-not-allowed disabled:opacity-50 " + tone + " " + className;
}
// Home-local controls: preserve legacy Button's API and implicit-submit behaviour elsewhere.
export const HomeButton = forwardRef(function HomeButton({children, variant = "secondary", className = "", type = "button", ...props}, ref) {
 return <button {...props} ref={ref} type={type} className={classes(tones[variant] || tones.secondary, className)}>{children}</button>;
});
export function HomeLink({children, variant = "secondary", className = "", to, ...props}) {
 return <Link {...props} to={to} className={classes(variant === "text" ? quietLink : tones[variant] || tones.secondary, className)}>{children}</Link>;
}
export function JumpLink({target,children,className=""}) {
 return <button type="button" className={"inline-flex items-center " + className} onClick={()=>{
  const node=document.getElementById(target);
  node?.scrollIntoView({block:"start",behavior:"instant"});
  node?.focus({preventScroll:true});
 }}>{children}</button>;
}
const controls = {children:PropTypes.node.isRequired, variant:PropTypes.oneOf(["primary","secondary","text"]), className:PropTypes.string};
HomeButton.propTypes={...controls,type:PropTypes.oneOf(["button","submit","reset"])};
HomeLink.propTypes={...controls,to:PropTypes.string.isRequired};
JumpLink.propTypes={children:PropTypes.node.isRequired,target:PropTypes.string.isRequired,className:PropTypes.string};
