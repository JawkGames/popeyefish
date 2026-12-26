export function read(k, f) {
  try {
    return localStorage.getItem('fish.' + k) ?? f;
  } catch {
    return f;
  }
}
export function save(k, v) {
  try {
    localStorage.setItem('fish.' + k, v);
  } catch {}
}
