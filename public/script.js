app.post('/register', (req, res) => {
  const { name, email, password, gender } = req.body;
  if (!req.session.users) req.session.users = [];
  req.session.users.push({ name, email, password, gender });
  console.log("✅ New user registered:", name);
  res.json({ message: '✅ Registration successful (sessional storage only).' });
});
