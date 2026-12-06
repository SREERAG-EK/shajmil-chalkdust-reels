# Local preview server for a storybook reel (127.0.0.1 only). Run: ruby serve.rb [port]
# POST /save?name=<file>.mp4  writes the recorded video to ~/Downloads (never overwrites: adds -2, -3…)
# POST /frame?name=<n>.jpg    writes a check image (contact sheet) to ./frames/
require 'webrick'
require 'fileutils'
root = File.expand_path(__dir__)
port = (ENV['PORT'] || ARGV[0] || 8770).to_i
out_dir = File.expand_path(ENV['REEL_OUT'] || '~/Downloads')
frame_dir = File.join(root, 'frames'); FileUtils.mkdir_p(frame_dir)
server = WEBrick::HTTPServer.new(Port: port, BindAddress: '127.0.0.1', DocumentRoot: root,
                                 AccessLog: [], Logger: WEBrick::Log.new($stderr, WEBrick::Log::WARN))
server.mount_proc('/save') do |req, res|
  raise WEBrick::HTTPStatus::MethodNotAllowed unless req.request_method == 'POST'
  name = File.basename(WEBrick::HTTPUtils.parse_query(req.query_string.to_s)['name'].to_s)
  name = 'reel.mp4' unless name =~ /\A[\w.\-]+\.(mp4|webm)\z/
  base, ext = name.sub(/\.(mp4|webm)\z/, ''), File.extname(name)
  path = File.join(out_dir, name); n = 2
  while File.exist?(path) do path = File.join(out_dir, "#{base}-#{n}#{ext}"); n += 1 end
  body = req.body || ''
  File.binwrite(path, body)
  res['Content-Type'] = 'text/plain'
  res.body = "#{File.basename(path)} #{body.bytesize}"
end
server.mount_proc('/frame') do |req, res|
  name = File.basename(WEBrick::HTTPUtils.parse_query(req.query_string.to_s)['name'].to_s)
  raise WEBrick::HTTPStatus::BadRequest unless name =~ /\A[\w\-]+\.(png|jpg)\z/
  File.binwrite(File.join(frame_dir, name), req.body || '')
  res.body = 'ok'
end
trap('INT') { server.shutdown }
trap('TERM') { server.shutdown }
puts "Serving #{root} on http://127.0.0.1:#{port}"
server.start
