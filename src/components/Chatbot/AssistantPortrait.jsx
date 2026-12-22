export function AssistantPortrait({ className = "w-7 h-7" }) {
  return (
    <img
      src="/assistant-dore.jpg"
      alt=""
      className={`${className} object-cover object-[center_30%]`}
      aria-hidden="true"
    />
  );
}
