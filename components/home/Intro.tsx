/** Shown once per session by the inline script in the layout. Pure CSS, so it always clears itself. */
export default function Intro() {
  return (
    <div className="intro" aria-hidden="true">
      <div className="letters"><span><b>Saif</b></span><span><b>Ibrahim</b></span></div>
    </div>
  );
}
