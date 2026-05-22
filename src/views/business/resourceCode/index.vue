<template>
  <div style="display:flex;width:200px">
      <el-input v-model="code"></el-input>
      <el-button @click="aaa">查询</el-button>
  </div>
</template>

<script>
import form from './form';
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
export default {
 name: '',
  components: {
      form,
  },
  data() {
    return {
      code:"",
    };
  },
  
  mounted() {
  },
  
  methods: {
    aaa(){
      this.$layer.iframe({
        content: {
          content: form,
          parent: this,
          data: {
              code:this.code
          },
        },
        area: defaultWindowSize(),
        title: "成品码查询",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: false,
        resize: true,
      });
    },

  },
}
</script>

<style>

</style>
