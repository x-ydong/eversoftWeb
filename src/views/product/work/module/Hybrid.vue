 <template>
  <div>
    <iframe :src="src" style="width:100%;height:700px"></iframe>
  </div>
</template>

<script>
export default {
  props: {
    src: {
      type: String,
      default:''
    }
  }
};
</script>

<style scoped></style>
