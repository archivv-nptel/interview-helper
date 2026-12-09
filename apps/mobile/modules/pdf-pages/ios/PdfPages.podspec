Pod::Spec.new do |s|
  s.name = 'PdfPages'
  s.version = '0.0.0'
  s.summary = 'On-device PDF page rasterization'
  s.description = s.summary
  s.license = 'MIT'
  s.author = 'Interview Helper'
  s.homepage = 'https://github.com/archivv-nptel/interview-helper'
  s.platforms = { :ios => '17.4' }
  s.source = { :git => 'https://github.com/archivv-nptel/interview-helper.git' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '*.swift'
  s.frameworks = 'PDFKit', 'UIKit'
end
