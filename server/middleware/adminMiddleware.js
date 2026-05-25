const adminMiddleware =
  (req, res, next) => {

    try {

      // Check logged in user
      if (!req.user) {

        return res.status(401).json({

          message :
            "Unauthorized"
        });
      }

      // Check admin role
      if (
        req.user.role !==
        "admin"
      ) {

        return res.status(403).json({

          message:
            "Admin access denied"
        });
      }

      next();

    } catch (error) {

      res.status(500).json({

        message:
          error.message
      });
    }
  };

export default adminMiddleware;