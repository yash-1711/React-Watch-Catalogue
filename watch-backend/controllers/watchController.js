import Watch from "../models/Watch.js";

// ✅ Create Watch
export const createWatch = async (req, res) => {
  try {
    const watch = await Watch.create(req.body);
    res.status(201).json({
      success: true,
      watch
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ✅ Get All Watches (with category filter)
export const getAllWatches = async (req, res) => {
  try {
    const { category } = req.query;

    let filter = {};

    // If category is provided (men/women)
    if (category) {
      filter.category = category.toLowerCase(); 
    }

    const watches = await Watch.find(filter);

    res.json({
      success: true,
      count: watches.length,
      watches
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ✅ Get Single Watch
export const getWatch = async (req, res) => {
  try {
    const watch = await Watch.findById(req.params.id);

    if (!watch) {
      return res.status(404).json({
        success: false,
        message: "Watch not found"
      });
    }

    res.json({
      success: true,
      watch
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ✅ Update Watch
export const updateWatch = async (req, res) => {
  try {
    const watch = await Watch.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json({
      success: true,
      watch
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ✅ Delete Watch
export const deleteWatch = async (req, res) => {
  try {
    await Watch.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Watch deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
