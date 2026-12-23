import React from 'react'
import styles from './Video.module.css'

const Video = () => {
  return (
     <main className={styles.container}>
      <video
        className={styles.video}
        autoPlay
        muted
        loop
        playsInline
      >
        <source src="/videos/intro.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    </main>
  )
}

export default Video