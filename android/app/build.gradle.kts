import java.io.File
import java.util.Properties

plugins {
    id("com.android.application")
}

android {
    namespace = "org.clipsat.app"
    compileSdk = 36

    defaultConfig {
        applicationId = "org.clipsat.app"
        minSdk = 24
        targetSdk = 36
        versionCode = 40
        versionName = "4.7.19"

        ndk {
            debugSymbolLevel = "FULL"
        }
    }

    signingConfigs {
        val ksProps = Properties()
        val ksPropsFile = rootProject.file("keystore.properties")
        if (ksPropsFile.exists()) {
            ksPropsFile.inputStream().use { ksProps.load(it) }
        }
        val ksPass = providers.gradleProperty("keystorePassword").orNull
            ?: providers.environmentVariable("CLIPSAT_KEYSTORE_PASSWORD").orNull
            ?: ksProps.getProperty("storePassword")
        val ksAlias = providers.gradleProperty("keyAlias").orNull
            ?: providers.environmentVariable("CLIPSAT_KEY_ALIAS").orNull
            ?: ksProps.getProperty("keyAlias")
            ?: "clipsat-upload"
        val ksKeyPass = providers.gradleProperty("keyPassword").orNull
            ?: providers.environmentVariable("CLIPSAT_KEY_PASSWORD").orNull
            ?: ksProps.getProperty("keyPassword")
            ?: ksPass
        val ksPath = providers.gradleProperty("keystoreFile").orNull
            ?: providers.environmentVariable("CLIPSAT_KEYSTORE_FILE").orNull
            ?: ksProps.getProperty("storeFile")
        val ksFile = if (!ksPath.isNullOrBlank()) file(ksPath) else File(System.getProperty("user.home"), "clipsat-upload-key.jks")
        if (!ksPass.isNullOrBlank() && ksFile.exists()) {
            create("release") {
                storeFile = ksFile
                storePassword = ksPass
                keyAlias = ksAlias
                keyPassword = ksKeyPass
            }
        }
    }

    buildTypes {
        debug {
            applicationIdSuffix = ".debug"
            isMinifyEnabled = false
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            signingConfig = signingConfigs.findByName("release") ?: signingConfigs.getByName("debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    packaging {
        jniLibs {
            useLegacyPackaging = false
        }
    }

    androidResources {
        // Compress standard offline JSON/HTML/JS/CSS assets maximally; leave fonts/images/audio uncompressed for fast byte-range seeking
        noCompress += listOf("woff2", "png", "webp", "jpg", "mp3", "m4a", "ogg", "opus", "wav")
    }

    lint {
        abortOnError = true
        warningsAsErrors = false
        checkReleaseBuilds = true
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-ktx:1.10.1")
    implementation("androidx.webkit:webkit:1.12.1")
}
