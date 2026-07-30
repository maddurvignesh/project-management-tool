const GUEST_USER = { _id: 'guest', username: 'Guest', email: 'guest@taskflow.local' };

export async function protect(req, res, next) {
  req.user = GUEST_USER;
  next();
}