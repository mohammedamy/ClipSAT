import java.io.File
import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "org.clipsat.app"
    compileSdk = 36

    defaultConfig {
        applicationId = "org.clipsat.app"
        minSdk = 24
        targetSdk = 36
        versionCode = 1
        versionName = "4.5.0"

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
        val ksPath = providers.gradleProperty("keystoreFile").orNull
            ?: ksProps.getProperty("storeFile")
        val ksFile = if (!ksPath.isNullOrBlank()) file(ksPath) else File(System.getProperty("user.home"), "clipsat-upload-key.jks")
        if (!ksPass.isNullOrBlank() && ksFile.exists()) {
            create("release") {
                storeFile = ksFile
                storePassword = ksPass
                keyAlias = ksProps.getProperty("keyAlias") ?: "clipsat-upload"
                keyPassword = providers.gradleProperty("keyPassword").orNull ?: ksPass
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

    kotlinOptions {
        jvmTarget = "17"
    }

    packaging {
        jniLibs {
            useLegacyPackaging = false
        }
    }

    androidResources {
        // Compress standard offline JSON/HTML/JS/CSS assets maximally; leave fonts/pngs untouched
        noCompress += listOf("woff2", "png", "webp", "jpg")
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
    implementation("androidx.core:core-splashscreen:1.0.1")
    implementation("androidx.webkit:webkit:1.12.1")
}
