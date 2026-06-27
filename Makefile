include $(TOPDIR)/rules.mk

PKG_NAME:=luci-app-homepage-api
PKG_VERSION:=1.1.0
PKG_RELEASE:=1
PKG_LICENSE:=MIT
PKG_MAINTAINER:=fu5502

include $(INCLUDE_DIR)/package.mk

define Package/luci-app-homepage-api
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=3. Applications
  TITLE:=Homepage OpenWrt widget API helper
  DEPENDS:=+luci-base +rpcd +uhttpd
  PKGARCH:=all
endef

define Package/luci-app-homepage-api/description
  Configure a read-only rpcd user and ACL for the Homepage OpenWrt widget.
endef

define Package/luci-app-homepage-api/conffiles
/etc/config/homepage_api
endef

define Build/Compile
endef

define Package/luci-app-homepage-api/install
	$(INSTALL_DIR) $(1)/etc/config
	$(INSTALL_DATA) ./root/etc/config/homepage_api $(1)/etc/config/homepage_api

	$(INSTALL_DIR) $(1)/etc/init.d
	$(INSTALL_BIN) ./root/etc/init.d/homepage-api $(1)/etc/init.d/homepage-api

	$(INSTALL_DIR) $(1)/etc/uci-defaults
	$(INSTALL_BIN) ./root/etc/uci-defaults/90_luci-app-homepage-api $(1)/etc/uci-defaults/90_luci-app-homepage-api

	$(INSTALL_DIR) $(1)/usr/libexec/homepage-api
	$(INSTALL_BIN) ./root/usr/libexec/homepage-api/apply $(1)/usr/libexec/homepage-api/apply

	$(INSTALL_DIR) $(1)/usr/share/luci/menu.d
	$(INSTALL_DATA) ./root/usr/share/luci/menu.d/luci-app-homepage-api.json $(1)/usr/share/luci/menu.d/luci-app-homepage-api.json

	$(INSTALL_DIR) $(1)/usr/share/rpcd/acl.d
	$(INSTALL_DATA) ./root/usr/share/rpcd/acl.d/luci-app-homepage-api.json $(1)/usr/share/rpcd/acl.d/luci-app-homepage-api.json

	$(INSTALL_DIR) $(1)/www/luci-static/resources/view/homepage-api
	$(INSTALL_DATA) ./htdocs/luci-static/resources/view/homepage-api/config.js $(1)/www/luci-static/resources/view/homepage-api/config.js
endef

define Package/luci-app-homepage-api/postinst
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	/etc/init.d/homepage-api enable >/dev/null 2>&1 || true
	[ -x /etc/uci-defaults/90_luci-app-homepage-api ] && /etc/uci-defaults/90_luci-app-homepage-api || true
	rm -f /tmp/luci-indexcache
	/etc/init.d/rpcd restart >/dev/null 2>&1 || true
	/etc/init.d/uhttpd restart >/dev/null 2>&1 || true
}
exit 0
endef

$(eval $(call BuildPackage,luci-app-homepage-api))
