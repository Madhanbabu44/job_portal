import "./Chip.css";

const Chip = ({ children, variant = "default", onClick }) => {
    const className = `chip chip-${variant}`;

    if (onClick) return <button type="button" className={className} onClick={onClick}>{children}</button>;

    return <span className={className}>{children}</span>;
}

export default Chip