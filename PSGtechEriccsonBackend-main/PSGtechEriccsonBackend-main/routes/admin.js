const express = require('express');
const router = express.Router();
const Proposal = require('../models/Proposal');
const Announcement = require('../models/Announcement');
const Settings = require('../models/Settings');

const verifyAdmin = (req, res, next) => {
  const { password } = req.body;
  if (password !== process.env.ADMIN_PASSWORD && password !== 'admin@ericsson2024') {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  next();
};

router.post('/proposals', verifyAdmin, async (req, res) => {
  try {
    const proposals = await Proposal.find().sort({ submittedAt: -1 });
    res.json(proposals);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching proposals', error: error.message });
  }
});

router.post('/proposals/:id/status', verifyAdmin, async (req, res) => {
  try {
    const proposal = await Proposal.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!proposal) return res.status(404).json({ message: 'Proposal not found' });
    res.json(proposal);
  } catch (error) {
    res.status(500).json({ message: 'Error updating proposal status', error: error.message });
  }
});

router.post('/toggle-selection/:id', verifyAdmin, async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);
    if (!proposal) return res.status(404).json({ message: 'Proposal not found' });
    const newStatus = proposal.status === 'selected' ? 'submitted' : 'selected';
    if (newStatus === 'selected') {
      const selectedCount = await Proposal.countDocuments({ status: 'selected' });
      if (selectedCount >= 15) {
        return res.status(400).json({ message: 'Maximum of 15 teams already selected', selectedCount });
      }
    }
    proposal.status = newStatus;
    await proposal.save();
    res.json({
      success: true,
      proposal,
      message: `Team ${newStatus === 'selected' ? 'selected' : 'deselected'} successfully`
    });
  } catch (error) {
    res.status(500).json({ message: 'Error toggling selection', error: error.message });
  }
});

router.post('/select-teams', verifyAdmin, async (req, res) => {
  try {
    const { teamIds } = req.body;
    if (!Array.isArray(teamIds) || teamIds.length !== 15) {
      return res.status(400).json({ message: 'Exactly 15 team IDs required' });
    }
    await Proposal.updateMany({}, { status: 'submitted' });
    const result = await Proposal.updateMany(
      { _id: { $in: teamIds.slice(0, 15) } },
      { status: 'selected' }
    );
    res.json({
      success: true,
      message: 'Teams selected successfully',
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    res.status(500).json({ message: 'Error selecting teams', error: error.message });
  }
});

router.post('/selected-count', verifyAdmin, async (req, res) => {
  try {
    const count = await Proposal.countDocuments({ status: 'selected' });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: 'Error getting selected count', error: error.message });
  }
});

router.post('/announcements', verifyAdmin, async (req, res) => {
  try {
    const announcement = new Announcement(req.body);
    await announcement.save();
    res.status(201).json(announcement);
  } catch (error) {
    res.status(500).json({ message: 'Error creating announcement', error: error.message });
  }
});

router.post('/deadline', verifyAdmin, async (req, res) => {
  try {
    const { deadline } = req.body;
    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings({ submissionDeadline: deadline });
    } else {
      settings.submissionDeadline = deadline;
    }
    await settings.save();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: 'Error updating deadline', error: error.message });
  }
});

router.get('/settings', async (req, res) => {
  try {
    const settings = await Settings.findOne();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching settings', error: error.message });
  }
});

module.exports = router;
