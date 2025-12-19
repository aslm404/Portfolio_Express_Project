/**
 * Home Controller
 * Handles home and about page routes
 */
class HomeController {
  /**
   * Render home page
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static index(req, res) {
    res.render('index');
  }

  /**
   * Render about page
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static about(req, res) {
    res.render('about');
  }

  /**
   * Render resume form page
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static resumeForm(req, res) {
    res.render('resume-form', {
      errors: null,
      error: null,
      formData: null,
    });
  }
}

export default HomeController;

