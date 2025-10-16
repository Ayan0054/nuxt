// packages/telemetry/module.ts
import { defineNuxtModule, addServerHandler, createResolver } from '@nuxt/kit'

export interface TelemetryOptions {
  enabled: boolean
  endpoint: string
  sampleRate: number  // 0–1 fraction
}

export default defineNuxtModule<TelemetryOptions>({
  meta: {
    name: 'nuxt-telemetry',
    configKey: 'telemetry'
  },
  defaults: {
    enabled: false,
    endpoint: 'https://telemetry.example.com/collect',
    sampleRate: 0.1
  },
  setup(options, nuxt) {
    if (!options.enabled) {
      return
    }

    // Add a server handler to receive metrics from client
    addServerHandler({
      route: '/__telemetry',
      handler: async (req, res) => {
        // parse request, validate, then forward
        const body = await useBody(req)
        // e.g. forward to options.endpoint
        // (you might want retries, batching, etc.)
        await fetch(options.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        })
        res.statusCode = 204
        res.end()
      }
    })

    // On client side: inject a plugin to send metrics
    const resolver = createResolver(import.meta.url)
    nuxt.options.runtimeConfig.public = nuxt.options.runtimeConfig.public || {}
    nuxt.options.runtimeConfig.public.telemetry = {
      endpoint: options.endpoint
    }

    nuxt.hook('app:rendered', (rendererContext) => {
      // We can inject a script tag or send data via fetch from client
      // Example: send page load time
      const timing = rendererContext._renderResponseTime
      // (This is just illustration; real data collection might differ)
    })
  }
}
