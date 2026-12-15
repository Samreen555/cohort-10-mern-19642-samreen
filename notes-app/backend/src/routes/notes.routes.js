const router = require('express').Router();
const { z } = require('zod');
const ctrl = require('../controllers/notes.controller');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

const noteSchema = z.object({
  title: z.string().trim().min(1).max(255),
  content: z.string().default(''),
});

router.use(auth);
router.get('/', ctrl.list);
router.get('/:id', ctrl.getOne);
router.post('/', validate(noteSchema), ctrl.create);
router.put('/:id', validate(noteSchema), ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
