<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#0b0e14" />
    <meta
      name="description"
      content="IronLog — Gym workout logger, exercise library, and weekly calendar backed by Laravel & MySQL."
    />
    <link rel="icon" type="image/svg+xml" href="{{ asset('icon.svg') }}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
      rel="stylesheet"
    />
    <meta name="csrf-token" content="{{ csrf_token() }}" />
    <title>IronLog — Laravel Gym Log</title>
    <script>
      window.__IRONLOG_BASE__ = @json(rtrim(url('/'), '/'));
      window.__IRONLOG_USER__ = @json(auth()->user()?->toFrontendArray());
    </script>
    @viteReactRefresh
    @vite(['resources/js/main.tsx'])
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
