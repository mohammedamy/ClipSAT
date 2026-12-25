pluginManagement {
    repositories {
        google()
        val mcProp = providers.gradleProperty("mavenCentralMirror").orNull
            ?: System.getenv("MAVEN_CENTRAL_MIRROR")
        val cached = System.getProperty("clipsat.mc.useMirror")
        val useMirror = if (!mcProp.isNullOrBlank()) {
            true
        } else if (cached != null) {
            cached == "true"
        } else {
            val throttled = runCatching {
                val conn = java.net.URI("https://repo.maven.apache.org/maven2/").toURL()
                    .openConnection() as java.net.HttpURLConnection
                conn.requestMethod = "HEAD"
                conn.connectTimeout = 2500
                conn.readTimeout = 2500
                conn.responseCode == 429 || conn.responseCode == 403
            }.getOrDefault(false)
            System.setProperty("clipsat.mc.useMirror", throttled.toString())
            throttled
        }
        if (useMirror) {
            maven(url = mcProp?.takeIf { it.isNotBlank() } ?: "https://maven.aliyun.com/repository/central")
            maven(url = "https://repo.huaweicloud.com/repository/maven")
        } else {
            mavenCentral()
        }
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        val mcProp = providers.gradleProperty("mavenCentralMirror").orNull
            ?: System.getenv("MAVEN_CENTRAL_MIRROR")
        val useMirror = !mcProp.isNullOrBlank() || System.getProperty("clipsat.mc.useMirror") == "true"
        if (useMirror) {
            maven(url = mcProp?.takeIf { it.isNotBlank() } ?: "https://maven.aliyun.com/repository/central")
            maven(url = "https://repo.huaweicloud.com/repository/maven")
        } else {
            mavenCentral()
        }
    }
}

rootProject.name = "ClipSAT"
include(":app")
