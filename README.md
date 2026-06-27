# luci-app-homepage-api

LuCI plugin for creating the read-only OpenWrt `rpcd` API user used by the
Homepage OpenWrt widget.

The plugin is based on the manual flow from the referenced article:

- install an rpcd ACL named `homepage`
- create or adopt an `/etc/config/rpcd` login for the Homepage widget
- grant only read-only ubus methods needed by the widget
- provide a `services.yaml` snippet for Homepage

## Files Installed

- `/usr/share/rpcd/acl.d/homepage.json`
- `/etc/config/homepage_api`
- `/etc/init.d/homepage-api`
- `/usr/libexec/homepage-api/apply`
- `/usr/share/luci/menu.d/luci-app-homepage-api.json`
- `/usr/share/rpcd/acl.d/luci-app-homepage-api.json`

## Build

Runtime requirements on the router:

- `luci-base`
- `rpcd`
- `uhttpd`

They are present on normal LuCI-enabled OpenWrt/ImmortalWrt systems. The package
does not force these dependencies during CI builds so GitHub Actions can produce
the small plugin artifact without recursively compiling the LuCI stack.

Copy this directory into an OpenWrt or ImmortalWrt build tree:

```sh
cp -r luci-app-homepage-api /path/to/openwrt/package/
cd /path/to/openwrt
./scripts/feeds update -a
./scripts/feeds install -a
make menuconfig
```

Select:

```text
LuCI -> Applications -> luci-app-homepage-api
```

Then build:

```sh
make package/luci-app-homepage-api/compile V=s
```

## Use

After installing the package:

1. Open LuCI.
2. Go to `Services -> Homepage API`.
3. Enable the API user.
4. Set a password.
5. Save & Apply.
6. Copy the generated `services.yaml` snippet into Homepage and replace the
   password placeholder with the password you entered.

The plaintext password is converted with `uhttpd -m` and removed from UCI after
Save & Apply. Only the password hash remains on the router.

If a `homepage` rpcd login already exists during package installation, the
plugin imports its password hash and enables itself automatically.

## Manual Test

Login:

```sh
curl -s -X POST http://ROUTER/ubus \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"call","params":["00000000000000000000000000000000","session","login",{"username":"homepage","password":"YOUR_PASSWORD"}]}'
```

Use the returned `ubus_rpc_session`:

```sh
curl -s -X POST http://ROUTER/ubus \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"call","params":["SESSION_ID","system","info",{}]}'
```
