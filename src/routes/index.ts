import { Router } from 'express'
import userRoutes from './user.routes'
import authRoutes from './auth.routes'
import roleRoutes from './role.routes'
import permissionRoutes from './permission.routes'
import standardReferenceRoutes from './data-master/standardReference.routes'
import standardReferenceDetailRoutes from './data-master/standardReferenceDetail.routes'
import menuRoutes from './data-master/menu.routes'
import positionRoutes from './data-master/position.routes'
import documentTypeRoutes from './data-master/documentType.routes'
import territoryRoutes from './data-master/territory.routes'
import departmentRoutes from './data-master/department.routes'
import provinceRoutes from './data-master/province.routes'
import cityRoutes from './data-master/city.routes'
import districtRoutes from './data-master/district.routes'
import villageRoutes from './data-master/village.routes'
import faqRoutes from './data-master/faq.routes'
import sectionContentRoutes from './data-master/sectionContent.routes'
import sectionContentItemRoutes from './data-master/sectionContentItem.routes'
import candidateRoute from './candidate/candidate.routes'
import candidateAddressRoute from './candidate/candidateAddress.routes'
import candidateEducationalBackgroundRoute from './candidate/candidateEducationalBackground.routes'
import candidateWorkExperienceRoute from './candidate/candidateWorkExperience.routes'
import candidateOrganizationalExperienceRoute from './candidate/candidateOrganizationalExperience.routes'
import candidateSkillRoute from './candidate/candidateSkill.routes'
import jobsRoutes from './jobs.routes'
import { requireAuth } from '@/middleware/authMiddleware'
import notificationRoutes from './notification.routes'
import pushNotificationRoutes from './pushNotification.routes'
import logRoutes from './log.routes'

const router = Router()

// Auth routes
router.use('/auth', authRoutes)

// User management routes
router.use('/users', requireAuth, userRoutes)
router.use('/roles', requireAuth, roleRoutes)
router.use('/permissions', requireAuth, permissionRoutes)

/* Data master routes */
router.use('/standard-references', requireAuth, standardReferenceRoutes)
router.use('/standard-reference-details', requireAuth, standardReferenceDetailRoutes)
router.use('/menus', menuRoutes)
router.use('/positions', requireAuth, positionRoutes)
router.use('/territories', requireAuth, territoryRoutes)
router.use('/document-types', requireAuth, documentTypeRoutes)
router.use('/departments', requireAuth, departmentRoutes)
router.use('/provinces', requireAuth, provinceRoutes)
router.use('/cities', requireAuth, cityRoutes)
router.use('/districts', requireAuth, districtRoutes)
router.use('/villages', requireAuth, villageRoutes)
router.use('/faqs', requireAuth, faqRoutes)
router.use('/section-contents', requireAuth, sectionContentRoutes)
router.use('/section-content-items', requireAuth, sectionContentItemRoutes)

/* Candidate routes */
router.use('/candidates', requireAuth, candidateRoute)
router.use('/candidate-addresses', requireAuth, candidateAddressRoute)
router.use('/candidate-educational-backgrounds', requireAuth, candidateEducationalBackgroundRoute)
router.use('/candidate-work-experiences', requireAuth, candidateWorkExperienceRoute)
router.use('/candidate-organizational-experiences', requireAuth, candidateOrganizationalExperienceRoute)
router.use('/candidate-skills', requireAuth, candidateSkillRoute)

// ** Jobs routes
router.use('/jobs', requireAuth, jobsRoutes)

// ** Log routes
router.use('/logs', requireAuth, logRoutes)

// !! Push Notification
router.use('/notifications', requireAuth, notificationRoutes)
router.use('/push', requireAuth, pushNotificationRoutes)

export default router
