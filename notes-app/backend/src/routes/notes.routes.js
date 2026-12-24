const router = require('express').Router();
const { z } = require('zod');
const ctrl = require('../controllers/notes.controller');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

const COLORS = ['none', 'sun', 'coral', 'mint', 'sky', 'lilac'];
const tags = z.array(z.string().trim().min(1).max(30)).max(10);

const noteSchema = z.object({
  title: z.string().trim().min(1).max(255),
  content: z.string().default(''),
  color: z.enum(COLORS).default('none'),
  tags: tags.default([]),
});

const patchSchema = z
  .object({
    is_favorite: z.boolean().optional(),
    is_pinned: z.boolean().optional(),
    is_archived: z.boolean().optional(),
    trashed: z.boolean().optional(),
    color: z.enum(COLORS).optional(),
    tags: tags.optional(),
  })
  .refine((body) => Object.keys(body).length > 0, { message: 'Provide at least one field to change' });

const importItem = z.object({
  title: z.string().trim().min(1).max(255),
  content: z.string().default(''),
  color: z.enum(COLORS).default('none'),
  tags: tags.default([]),
  is_favorite: z.boolean().default(false),
  is_pinned: z.boolean().default(false),
  is_archived: z.boolean().default(false),
});
const importSchema = z.object({ notes: z.array(importItem).min(1).max(500) });

router.use(auth);
router.get('/', ctrl.list);
router.get('/export', ctrl.exportNotes); // must come before /:id
router.post('/import', validate(importSchema), ctrl.importNotes);
router.get('/:id', ctrl.getOne);
router.post('/', validate(noteSchema), ctrl.create);
router.put('/:id', validate(noteSchema), ctrl.update);
router.patch('/:id', validate(patchSchema), ctrl.patch);
router.delete('/:id', ctrl.remove);

module.exports = router;
