import "./Button.css";

const Button = ({
    children,
    variant = "primary",
    href,
    onClick,
    type = "button",
    disabled = false,
}) => {
    const className = `btn btn-${variant}`;
    if (href)
        return (
            <a className={className} href={href}>
                {children}
            </a>
        );
    return (
        <button className={className} type={type} onClick={onClick} disabled={disabled}>
            {children}
        </button>
    );
}
export default Button