# chat

each chat is one address. messages go to `POST /estimate`. history sits in zustand and localStorage.

```
src/components/chat/     ChatDemo, MessageList, Composer
src/components/ui/       AddressPickerModal, GoogleMap
src/stores/chatStore.ts
src/lib/chatService.ts
src/app/app/chats
src/app/app/new-chat
```

api also has `GET /health`.

env:

```
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=
```

new chat is `/app/new-chat`, pick an address, confirm, land in the thread. enter sends. sidebar lists old chats. delete isn't done yet.

request:

```ts
{
  address: string
  postcode: string
  city: string
  country: string
  userQuery: string
}
```

response is `{ text, success, error? }`.

if nothing sends, check the api is on 3000, cors allows 3004, and the payload matches that shape. chats missing after refresh means localStorage or the persist config, look in the console.
