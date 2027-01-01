ARCHS = armv7
TARGET = iphone:clang:9.3:5.0

include $(THEOS)/makefiles/common.mk

APPLICATION_NAME = CookieClicker
CookieClicker_FILES = main.m
CookieClicker_FRAMEWORKS = UIKit Foundation AVFoundation CoreGraphics
CookieClicker_RESOURCE_DIRS = Resources

include $(THEOS_MAKE_PATH)/application.mk
