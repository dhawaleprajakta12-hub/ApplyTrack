const { Application, APPLICATION_STATUSES } = require('../models/Application');

// POST /api/applications
const createApplication = async (req, res, next) => {
  try {
    const application = await Application.create({
      ...req.body,
      user: req.user._id,
    });
    res.status(201).json({ success: true, data: application });
  } catch (error) {
    next(error);
  }
};

// GET /api/applications?search=infosys&status=Applied&jobType=Internship
const getApplications = async (req, res, next) => {
  try {
    const { search, status, jobType } = req.query;
    const filter = { user: req.user._id };

    if (search) {
      filter.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { jobTitle: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    if (status && status !== 'All') filter.status = status;
    if (jobType && jobType !== 'All') filter.jobType = jobType;

    const applications = await Application.find(filter).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/applications/stats
const getDashboardStats = async (req, res, next) => {
  try {
    const applications = await Application.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    const statusCounts = APPLICATION_STATUSES.reduce((acc, s) => {
      acc[s] = 0;
      return acc;
    }, {});

    applications.forEach((app) => {
      if (statusCounts[app.status] !== undefined) {
        statusCounts[app.status] += 1;
      }
    });

    const interviewStages = [
      'Aptitude Round',
      'Technical Round',
      'HR / Interview',
    ];
    const interviewsCount = interviewStages.reduce(
      (sum, stage) => sum + (statusCounts[stage] || 0),
      0
    );

    const recentApplications = applications.slice(0, 5);
    const upcomingInterviews = applications
      .filter(
        (app) => app.interviewDate && new Date(app.interviewDate) >= new Date()
      )
      .sort((a, b) => new Date(a.interviewDate) - new Date(b.interviewDate))
      .slice(0, 5);

    res.status(200).json({
      success: true,
      data: {
        totalApplications: applications.length,
        applied: statusCounts['Applied'],
        assessment: statusCounts['Assessment'],
        interviews: interviewsCount,
        selected: statusCounts['Selected'],
        rejected: statusCounts['Rejected'],
        offersReceived: statusCounts['Offer Received'],
        statusBreakdown: statusCounts,
        recentApplications,
        upcomingInterviews,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/applications/:id
const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!application) {
      res.status(404);
      throw new Error('Application not found');
    }
    res.status(200).json({ success: true, data: application });
  } catch (error) {
    next(error);
  }
};

// PUT /api/applications/:id
const updateApplication = async (req, res, next) => {
  try {
    const updates = { ...req.body };
    delete updates.user;

    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );
    if (!application) {
      res.status(404);
      throw new Error('Application not found');
    }
    res.status(200).json({ success: true, data: application });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/applications/:id
const deleteApplication = async (req, res, next) => {
  try {
    const application = await Application.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!application) {
      res.status(404);
      throw new Error('Application not found');
    }
    res.status(200).json({
      success: true,
      message: 'Application deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createApplication,
  getApplications,
  getDashboardStats,
  getApplicationById,
  updateApplication,
  deleteApplication,
};