import express from 'express';
import { dbAll, dbGet, dbRun } from '../db.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Get all trips for the logged-in user
router.get('/', auth, async (req, res) => {
  try {
    const trips = await dbAll('SELECT * FROM trips WHERE user_id = ? ORDER BY start_date ASC', [req.user.id]);
    
    // Parse expenses from text format to array objects
    const parsedTrips = trips.map(trip => {
      try {
        return {
          ...trip,
          expenses: JSON.parse(trip.expenses || '[]')
        };
      } catch (e) {
        return {
          ...trip,
          expenses: []
        };
      }
    });

    res.json(parsedTrips);
  } catch (error) {
    console.error('Error fetching trips:', error);
    res.status(500).json({ message: 'Could not retrieve trips.' });
  }
});

// Create a new trip
router.post('/', auth, async (req, res) => {
  try {
    const { destination, start_date, end_date, budget, notes } = req.body;

    if (!destination || !start_date || !end_date) {
      return res.status(400).json({ message: 'Destination, start date, and end date are required.' });
    }

    const cleanDestination = destination.trim();
    const cleanBudget = parseFloat(budget) || 0;
    const cleanNotes = notes ? notes.trim() : '';

    const result = await dbRun(
      'INSERT INTO trips (user_id, destination, start_date, end_date, budget, expenses, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.user.id, cleanDestination, start_date, end_date, cleanBudget, '[]', cleanNotes]
    );

    res.status(201).json({
      id: result.id,
      user_id: req.user.id,
      destination: cleanDestination,
      start_date,
      end_date,
      budget: cleanBudget,
      expenses: [],
      notes: cleanNotes
    });
  } catch (error) {
    console.error('Error creating trip:', error);
    res.status(500).json({ message: 'Could not create trip.' });
  }
});

// Update trip details
router.put('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { destination, start_date, end_date, budget, notes } = req.body;

    if (!destination || !start_date || !end_date) {
      return res.status(400).json({ message: 'Destination, start date, and end date are required.' });
    }

    const cleanDestination = destination.trim();
    const cleanBudget = parseFloat(budget) || 0;
    const cleanNotes = notes ? notes.trim() : '';

    // Verify trip ownership
    const trip = await dbGet('SELECT * FROM trips WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found or unauthorized.' });
    }

    await dbRun(
      'UPDATE trips SET destination = ?, start_date = ?, end_date = ?, budget = ?, notes = ? WHERE id = ?',
      [cleanDestination, start_date, end_date, cleanBudget, cleanNotes, id]
    );

    let parsedExpenses = [];
    try {
      parsedExpenses = JSON.parse(trip.expenses || '[]');
    } catch (_) {}

    res.json({
      id: parseInt(id),
      user_id: req.user.id,
      destination: cleanDestination,
      start_date,
      end_date,
      budget: cleanBudget,
      expenses: parsedExpenses,
      notes: cleanNotes
    });
  } catch (error) {
    console.error('Error updating trip:', error);
    res.status(500).json({ message: 'Could not update trip.' });
  }
});

// Delete a trip
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    // Verify trip ownership
    const trip = await dbGet('SELECT * FROM trips WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found or unauthorized.' });
    }

    await dbRun('DELETE FROM trips WHERE id = ?', [id]);
    res.json({ message: 'Trip successfully deleted.' });
  } catch (error) {
    console.error('Error deleting trip:', error);
    res.status(500).json({ message: 'Could not delete trip.' });
  }
});

// Add an expense item to a trip
router.post('/:id/expenses', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { category, description, amount, date } = req.body;

    if (!category || !amount || !date) {
      return res.status(400).json({ message: 'Category, amount, and date are required.' });
    }

    // Verify ownership
    const trip = await dbGet('SELECT * FROM trips WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found or unauthorized.' });
    }

    let expenses = [];
    try {
      expenses = JSON.parse(trip.expenses || '[]');
    } catch (_) {
      expenses = [];
    }

    const newExpense = {
      id: Date.now().toString() + '-' + Math.floor(Math.random() * 1000), // dynamic unique key
      category: category.trim(),
      description: description ? description.trim() : '',
      amount: parseFloat(amount) || 0,
      date
    };

    expenses.push(newExpense);

    await dbRun('UPDATE trips SET expenses = ? WHERE id = ?', [JSON.stringify(expenses), id]);
    res.status(201).json(newExpense);
  } catch (error) {
    console.error('Error adding expense:', error);
    res.status(500).json({ message: 'Could not log expense.' });
  }
});

// Delete an expense item from a trip
router.delete('/:id/expenses/:expenseId', auth, async (req, res) => {
  try {
    const { id, expenseId } = req.params;

    // Verify ownership
    const trip = await dbGet('SELECT * FROM trips WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found or unauthorized.' });
    }

    let expenses = [];
    try {
      expenses = JSON.parse(trip.expenses || '[]');
    } catch (_) {
      expenses = [];
    }

    const originalLength = expenses.length;
    expenses = expenses.filter(exp => exp.id !== expenseId);

    if (expenses.length === originalLength) {
      return res.status(404).json({ message: 'Expense item not found.' });
    }

    await dbRun('UPDATE trips SET expenses = ? WHERE id = ?', [JSON.stringify(expenses), id]);
    res.json({ message: 'Expense successfully deleted.' });
  } catch (error) {
    console.error('Error deleting expense:', error);
    res.status(500).json({ message: 'Could not delete expense.' });
  }
});

export default router;
