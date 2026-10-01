# google maps

the address picker loads the maps js api in the browser.

1. in google cloud, turn on Maps JavaScript API and Places API
2. make a key and restrict it to the site
3. put it in `.env.local`

```
NEXT_PUBLIC_GOOGLE_MAPS_KEY=your_key
```

`NEXT_PUBLIC_` means the key is in the client bundle. that's how the js api works. lock the key to the domain.

map opens centered on london. marker is draggable. `useGoogleMaps` loads the script, `GoogleMap` draws it, `AddressPickerModal` is the screen around it.
