include $(TOPDIR)/rules.mk

PKG_NAME:=luci-app-homepage-api
PKG_VERSION:=1.1.0
PKG_RELEASE:=1
PKG_LICENSE:=MIT

LUCI_TITLE:=LuCI support for Homepage OpenWrt widget API access
LUCI_DESCRIPTION:=Configure a read-only rpcd user and ACL for the Homepage OpenWrt widget.
LUCI_DEPENDS:=+luci-base +rpcd +uhttpd
LUCI_PKGARCH:=all

define Package/$(PKG_NAME)/conffiles
/etc/config/homepage_api
endef

define Package/$(PKG_NAME)/postinst
#!/bin/sh
chmod +x "$${IPKG_INSTROOT}/etc/init.d/homepage-api" 2>/dev/null || true
chmod +x "$${IPKG_INSTROOT}/usr/libexec/homepage-api/apply" 2>/dev/null || true
chmod +x "$${IPKG_INSTROOT}/etc/uci-defaults/90_luci-app-homepage-api" 2>/dev/null || true
[ -n "$${IPKG_INSTROOT}" ] || /etc/init.d/homepage-api enable >/dev/null 2>&1 || true
exit 0
endef

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature
