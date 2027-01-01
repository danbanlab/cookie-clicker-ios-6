#import <UIKit/UIKit.h>
#import <AVFoundation/AVFoundation.h>

@interface CookieViewController : UIViewController <UIWebViewDelegate, AVAudioPlayerDelegate>
@property (nonatomic, strong) UIWebView *webView;
@property (nonatomic, strong) AVAudioPlayer *bgmPlayer;
@property (nonatomic, strong) NSArray *musicTracks;
@property (nonatomic, assign) NSInteger currentTrackIndex;
@end

@implementation CookieViewController

- (void)viewDidLoad {
    [super viewDidLoad];
    self.view.backgroundColor = [UIColor blackColor];

    [[NSURLCache sharedURLCache] setMemoryCapacity:0];
    [[NSURLCache sharedURLCache] setDiskCapacity:0];

    self.webView = [[UIWebView alloc] initWithFrame:self.view.bounds];
    self.webView.autoresizingMask = UIViewAutoresizingFlexibleWidth | UIViewAutoresizingFlexibleHeight;
    self.webView.delegate = self;
    self.webView.scrollView.bounces = NO;
    self.webView.scrollView.scrollEnabled = NO;
    self.webView.scalesPageToFit = NO;
    [self.view addSubview:self.webView];

    NSString *htmlPath = [[NSBundle mainBundle] pathForResource:@"index" ofType:@"html" inDirectory:@"www"];
    NSURL *fileURL = [NSURL fileURLWithPath:htmlPath];
    [self.webView loadRequest:[NSURLRequest requestWithURL:fileURL]];

    [self setupMusicFolderAndPlay];
}

- (void)didReceiveMemoryWarning {
    [super didReceiveMemoryWarning];
    [[NSURLCache sharedURLCache] removeAllCachedResponses];
}

- (void)appendErrorLog:(NSString *)text {
    NSArray *paths = NSSearchPathForDirectoriesInDomains(NSDocumentDirectory, NSUserDomainMask, YES);
    NSString *logPath = [[paths firstObject] stringByAppendingPathComponent:@"error_log.txt"];
    NSString *entry = [NSString stringWithFormat:@"[%@] %@\n----------------------------------------\n", [NSDate date], text];
    NSFileHandle *fh = [NSFileHandle fileHandleForWritingAtPath:logPath];
    if (fh) {
        [fh seekToEndOfFile];
        [fh writeData:[entry dataUsingEncoding:NSUTF8StringEncoding]];
        [fh closeFile];
    } else {
        [entry writeToFile:logPath atomically:YES encoding:NSUTF8StringEncoding error:nil];
    }
}

- (void)setupMusicFolderAndPlay {
    NSArray *paths = NSSearchPathForDirectoriesInDomains(NSDocumentDirectory, NSUserDomainMask, YES);
    NSString *musicDir = [[paths firstObject] stringByAppendingPathComponent:@"Music"];
    NSFileManager *fm = [NSFileManager defaultManager];

    if (![fm fileExistsAtPath:musicDir]) {
        [fm createDirectoryAtPath:musicDir withIntermediateDirectories:YES attributes:nil error:nil];
    }

    NSArray *files = [fm contentsOfDirectoryAtPath:musicDir error:nil];
    NSMutableArray *tracks = [NSMutableArray array];
    for (NSString *file in files) {
        NSString *ext = [[file pathExtension] lowercaseString];
        if ([ext isEqualToString:@"mp3"] || [ext isEqualToString:@"m4a"]) {
            [tracks addObject:[musicDir stringByAppendingPathComponent:file]];
        }
    }

    self.musicTracks = tracks;
    if (self.musicTracks.count > 0 && !self.bgmPlayer.isPlaying) {
        self.currentTrackIndex = 0;
        [self playTrackAtIndex:0];
    }
}

- (void)playTrackAtIndex:(NSInteger)index {
    if (self.musicTracks.count == 0) return;
    NSURL *trackURL = [NSURL fileURLWithPath:self.musicTracks[index]];
    self.bgmPlayer = [[AVAudioPlayer alloc] initWithContentsOfURL:trackURL error:nil];
    self.bgmPlayer.delegate = self;
    self.bgmPlayer.volume = 0.6;
    [self.bgmPlayer prepareToPlay];
    [self.bgmPlayer play];
}

- (void)audioPlayerDidFinishPlaying:(AVAudioPlayer *)player successfully:(BOOL)flag {
    if (self.musicTracks.count == 0) return;
    self.currentTrackIndex = (self.currentTrackIndex + 1) % self.musicTracks.count;
    [self playTrackAtIndex:self.currentTrackIndex];
}

- (BOOL)webView:(UIWebView *)webView shouldStartLoadWithRequest:(NSURLRequest *)request navigationType:(UIWebViewNavigationType)navigationType {
    NSURL *url = [request URL];
    if ([[url scheme] isEqualToString:@"cookie"]) {
        NSString *host = [url host];
        if ([host isEqualToString:@"save"]) {
            NSString *saveData = [webView stringByEvaluatingJavaScriptFromString:@"Game.WriteSave(1)"];
            if (saveData && saveData.length > 0) {
                [[NSUserDefaults standardUserDefaults] setObject:saveData forKey:@"CC_SaveData"];
                [[NSUserDefaults standardUserDefaults] synchronize];
            }
        } else if ([host isEqualToString:@"volume"]) {
            NSString *query = [url query];
            if ([query hasPrefix:@"v="]) {
                float vol = [[query substringFromIndex:2] floatValue];
                self.bgmPlayer.volume = vol;
            }
        } else if ([host isEqualToString:@"nexttrack"]) {
            if (self.musicTracks.count > 0) {
                self.currentTrackIndex = (self.currentTrackIndex + 1) % self.musicTracks.count;
                [self playTrackAtIndex:self.currentTrackIndex];
            }
        } else if ([host isEqualToString:@"error"]) {
            NSString *rawMsg = [[url query] stringByReplacingPercentEscapesUsingEncoding:NSUTF8StringEncoding];
            if (!rawMsg) rawMsg = @"Unknown JavaScript Error";
            [self appendErrorLog:rawMsg];
            NSString *shortMsg = rawMsg.length > 350 ? [[rawMsg substringToIndex:350] stringByAppendingString:@"\n...(full log in Documents/error_log.txt)"] : rawMsg;
            UIAlertView *alert = [[UIAlertView alloc] initWithTitle:@"Cookie Clicker JS Error"
                                                            message:shortMsg
                                                           delegate:nil
                                                  cancelButtonTitle:@"OK"
                                                  otherButtonTitles:nil];
            [alert show];
        }
        return NO;
    }
    return YES;
}

- (void)webViewDidFinishLoad:(UIWebView *)webView {
    NSString *saved = [[NSUserDefaults standardUserDefaults] stringForKey:@"CC_SaveData"];
    if (saved && saved.length > 0) {
        NSString *js = [NSString stringWithFormat:@"if(window.Game && Game.LoadSave){ Game.LoadSave('%@'); }", saved];
        [webView stringByEvaluatingJavaScriptFromString:js];
    }
    NSString *trackName = self.musicTracks.count > 0
        ? [[self.musicTracks[self.currentTrackIndex] lastPathComponent] stringByReplacingOccurrencesOfString:@"'" withString:@""]
        : @"None (Drop .mp3 files in Documents/Music/)";
    NSString *statusJS = [NSString stringWithFormat:@"window.NativeMusicStatus = '%@';", trackName];
    [webView stringByEvaluatingJavaScriptFromString:statusJS];
}

- (BOOL)shouldAutorotateToInterfaceOrientation:(UIInterfaceOrientation)interfaceOrientation {
    if (UI_USER_INTERFACE_IDIOM() == UIUserInterfaceIdiomPad) {
        return UIInterfaceOrientationIsLandscape(interfaceOrientation);
    }
    return (interfaceOrientation == UIInterfaceOrientationPortrait);
}

@end

@interface AppDelegate : UIResponder <UIApplicationDelegate>
@property (nonatomic, strong) UIWindow *window;
@property (nonatomic, strong) CookieViewController *vc;
@end

@implementation AppDelegate
- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions {
    [[UIApplication sharedApplication] setStatusBarHidden:YES];
    self.window = [[UIWindow alloc] initWithFrame:[[UIScreen mainScreen] bounds]];
    self.vc = [[CookieViewController alloc] init];
    self.vc.wantsFullScreenLayout = YES;
    self.window.rootViewController = self.vc;
    [self.window makeKeyAndVisible];
    return YES;
}

- (void)applicationDidBecomeActive:(UIApplication *)application {
    [self.vc setupMusicFolderAndPlay];
}
@end

int main(int argc, char *argv[]) {
    @autoreleasepool {
        return UIApplicationMain(argc, argv, nil, NSStringFromClass([AppDelegate class]));
    }
}
