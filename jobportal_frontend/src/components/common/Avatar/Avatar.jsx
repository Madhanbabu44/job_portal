import "./Avatar.css";

const Avatar = ({ name, photo, size = 36 }) => {
    const hue = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 360;
    const style = { width: size, height: size, fontSize: size * 0.42 };
    if (photo) return <img className="c-avatar-img" src={photo} alt="" style={style} />;
    return <span className="c-avatar" aria-hidden="true" style={{ ...style, background: `hsl(${hue} 55% 38%)` }}>{name[0]}</span>;
}
export default Avatar