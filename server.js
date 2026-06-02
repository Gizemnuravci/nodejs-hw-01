import express from 'express';
import { readContacts } from './src/utils/readContacts.js';
import { writeContacts } from './src/utils/writeContacts.js';
import { createFakeContact } from './src/utils/createFakeContact.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (_req, res) => {
  res.send({ message: 'Contacts server is running' });
});

app.get('/contacts', async (_req, res) => {
  const contacts = await readContacts();
  res.json(contacts);
});

app.get('/contacts/count', async (_req, res) => {
  const contacts = await readContacts();
  res.json({ count: contacts.length });
});

app.get('/contacts/:id', async (req, res) => {
  const contacts = await readContacts();
  const contact = contacts.find((item) => item.id === req.params.id);

  if (!contact) {
    return res.status(404).json({ error: 'Contact not found' });
  }

  res.json(contact);
});

app.post('/contacts', async (req, res) => {
  const body = req.body || {};
  const baseContact = createFakeContact();
  const contact = {
    ...baseContact,
    ...body,
    id: body.id || baseContact.id,
  };

  const contacts = await readContacts();
  contacts.push(contact);
  await writeContacts(contacts);

  res.status(201).json(contact);
});

app.delete('/contacts/last', async (_req, res) => {
  const contacts = await readContacts();
  if (contacts.length === 0) {
    return res.status(204).end();
  }

  const removedContact = contacts.pop();
  await writeContacts(contacts);
  res.json({ removed: removedContact });
});

app.delete('/contacts', async (_req, res) => {
  await writeContacts([]);
  res.json({ message: 'All contacts removed' });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
