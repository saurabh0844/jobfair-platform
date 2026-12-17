export default function Field({ label, name, type = "text", ...rest }) {
  return (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      <input id={name} name={name} type={type} required className="input" {...rest} />
    </div>
  );
}
