let initialized = false;
export async function initializeTelemetry() {
    const connectionString = process.env.APPLICATIONINSIGHTS_CONNECTION_STRING?.trim();
    if (!connectionString || initialized) {
        return;
    }
    const appInsightsModule = await import('applicationinsights');
    const appInsights = appInsightsModule.default ?? appInsightsModule;
    appInsights
        .setup(connectionString)
        .setAutoCollectRequests(true)
        .setAutoCollectPerformance(true)
        .setAutoCollectExceptions(true)
        .setAutoCollectDependencies(true)
        .setSendLiveMetrics(false)
        .setUseDiskRetryCaching(true)
        .start();
    initialized = true;
}
