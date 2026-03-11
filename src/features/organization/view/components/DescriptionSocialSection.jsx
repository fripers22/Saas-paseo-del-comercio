/**
 * DescriptionSocialSection Component
 * 
 * Left side: Organization description
 * Right side: Social media links (only shows if organization has social media)
 */

import styles from './DescriptionSocialSection.module.css';

export default function DescriptionSocialSection({ organization }) {
  if (!organization) return null;

  const getSocialIcon = (iconName) => {
    const icons = {
      facebook: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="24" height="24" rx="3" fill="#1877F2"/>
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm3.7 10h-2.6v8.4h-3V12h-2v-2.8h2V7.4c0-2 1.2-3.1 3-3.1.8 0 1.6.1 1.6.1v3h-1.1c-.9 0-1.1.4-1.1 1.1v1.4h2.8l-.3 2.8z" fill="white"/>
        </svg>
      ),
      instagram: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fd5949"/>
              <stop offset="5%" stopColor="#d6249f"/>
              <stop offset="45%" stopColor="#d6249f"/>
              <stop offset="60%" stopColor="#285AEB"/>
              <stop offset="90%" stopColor="#feda75"/>
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="20" height="20" rx="4.5" fill="url(#ig-grad)"/>
          <circle cx="12" cy="12" r="3.5" fill="white" stroke="white" strokeWidth="0.5"/>
          <rect x="6" y="6" width="12" height="12" rx="3" fill="none" stroke="white" strokeWidth="1.5"/>
          <circle cx="16.5" cy="7.5" r="1" fill="white"/>
        </svg>
      ),
      tiktok: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="24" height="24" rx="4" fill="#000000"/>
          <path d="M16.5 5.5c1.5.3 2.5 1.5 2.5 3v8c0 2.2-1.8 4-4 4s-4-1.8-4-4v-1.5M11 4v9.5c0 1.5-1.2 2.7-2.7 2.7-1.5 0-2.7-1.2-2.7-2.7v-6" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      )
    };
    return icons[iconName] || '🔗';
  };

  const getSocialLabel = (key) => {
    const labels = {
      facebook: 'Facebook',
      instagram: 'Instagram',
      tiktok: 'TikTok'
    };
    return labels[key] || key;
  };

  // Construir array de redes sociales del objeto JSONB
  const socialMediaArray = [];
  if (organization.socialMedia && typeof organization.socialMedia === 'object') {
    for (const [key, url] of Object.entries(organization.socialMedia)) {
      if (url && url.trim().length > 0) {
        socialMediaArray.push({
          id: key,
          key: key,
          name: getSocialLabel(key),
          url: url,
          icon: key
        });
      }
    }
  }

  return (
    <div className={styles.section}>
      <div className={styles.content}>
        {/* Left side - Description */}
        <div className={styles.descriptionBox}>
          <h2 className={styles.sectionTitle}>Acerca de nosotros</h2>
          <p className={styles.descriptionText}>
            {organization.description}
          </p>
        </div>

        {/* Right side - Social Media (solo si hay redes guardadas) */}
        {socialMediaArray.length > 0 && (
          <div className={styles.socialSection}>
            <h3 className={styles.socialTitle}>Síguenos</h3>
            <div className={styles.socialLinks}>
              {socialMediaArray.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialBox}
                  title={social.name}
                >
                  <div className={styles.socialIconWrapper}>
                    {getSocialIcon(social.icon)}
                  </div>
                  <span className={styles.socialName}>{social.name}</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
